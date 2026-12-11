<?php

namespace App\Models;

use CodeIgniter\Model;

class FacturaModel extends Model
{
    protected $table = 'facturas';
    protected $primaryKey = 'id_facturas';
    protected $returnType = 'array';
    protected $allowedFields = [
        'n_orden', 'fecha', 'total_a_pagar', 'servicio_asociado', 'estado',
        'metodo_pago', 'iva', 'factura_electronica', 'id_cliente', 'id_usuario',
    ];
    protected $useTimestamps = false;

    public const ESTADOS = ['PENDIENTE', 'PAGADA', 'ANULADA'];
    public const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Tarjeta', 'Otro'];

    public function filtrar(array $f, ?int $idCliente = null): static
    {
        $this->select('facturas.*, cliente.nombre_completo AS cliente_nombre,
                (SELECT COUNT(*) FROM factura_detalle fd WHERE fd.id_facturas = facturas.id_facturas) AS trabajos', false)
            ->join('cliente', 'cliente.id_cliente = facturas.id_cliente');

        if ($idCliente !== null) {
            $this->where('facturas.id_cliente', $idCliente);
        }
        if (!empty($f['estado']) && in_array($f['estado'], self::ESTADOS, true)) {
            $this->where('facturas.estado', $f['estado']);
        }
        if (!empty($f['q'])) {
            $this->groupStart()
                ->like('facturas.n_orden', $f['q'])
                ->orLike('cliente.nombre_completo', $f['q'])
                ->orLike('cliente.numero_identificacion', $f['q'])
                ->groupEnd();
        }

        return $this->orderBy('facturas.fecha', 'DESC')->orderBy('facturas.id_facturas', 'DESC');
    }

    public function getDetalle(int $id, ?int $idCliente = null): ?array
    {
        $this->select('facturas.*, cliente.nombre_completo AS cliente_nombre,
                cliente.numero_identificacion, usuario.id_usuario AS emisor_id', false)
            ->join('cliente', 'cliente.id_cliente = facturas.id_cliente')
            ->join('usuario', 'usuario.id_usuario = facturas.id_usuario')
            ->where('facturas.id_facturas', $id);

        if ($idCliente !== null) {
            $this->where('facturas.id_cliente', $idCliente);
        }

        return $this->first();
    }

    public function getTrabajos(int $idFactura): array
    {
        return $this->db->table('factura_detalle fd')
            ->select('fd.*, h.fecha AS fecha_servicio,
                COALESCE(h.servicio, s.nombre_servicio) AS servicio_nombre,
                COALESCE(h.placa_moto, m.placa) AS placa,
                COALESCE(h.tecnico_responsable, t.nombre_completo) AS tecnico')
            ->join('historial_de_servicios h', 'h.id_historialservicios = fd.id_historialservicios')
            ->join('servicio s', 's.id_servicio = h.id_servicio', 'left')
            ->join('moto m', 'm.id_moto = h.id_moto', 'left')
            ->join('tecnico t', 't.id_tecnico = h.id_tecnico', 'left')
            ->where('fd.id_facturas', $idFactura)
            ->orderBy('fd.id_factura_detalle', 'ASC')
            ->get()->getResultArray();
    }

    public function getHistorialDisponible(): array
    {
        $subconsulta = $this->db->table('factura_detalle')->select('id_historialservicios');

        return $this->db->table('historial_de_servicios h')
            ->select('h.id_historialservicios, h.fecha, h.estado, h.cliente AS cliente_snapshot,
                c.id_cliente, cl.nombre_completo AS cliente_nombre,
                COALESCE(h.servicio, s.nombre_servicio) AS servicio_nombre,
                COALESCE(h.placa_moto, m.placa) AS placa,
                COALESCE(h.precio, s.precio_servicio, 0) AS precio_facturable', false)
            ->join('citas c', 'c.id_citas = h.id_citas')
            ->join('cliente cl', 'cl.id_cliente = c.id_cliente')
            ->join('servicio s', 's.id_servicio = h.id_servicio', 'left')
            ->join('moto m', 'm.id_moto = h.id_moto', 'left')
            ->where('c.estado_cita', 'COMPLETADA')
            ->where('h.estado', 'FINALIZADA')
            ->whereNotIn('h.id_historialservicios', $subconsulta)
            ->orderBy('h.fecha', 'ASC')
            ->get()->getResultArray();
    }

    /**
     * Crea una factura desde uno o varios trabajos terminados, con sus precios históricos.
     * La FK/índice único de factura_detalle impide cobrar un trabajo dos veces.
     */
    public function crearDesdeHistorial(array $ids, int $idUsuario): array
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids), static fn ($id) => $id > 0)));
        if ($ids === []) {
            return ['ok' => false, 'error' => 'Selecciona al menos un trabajo terminado.'];
        }

        $this->db->transBegin();
        $subconsulta = $this->db->table('factura_detalle')->select('id_historialservicios');
        $trabajos = $this->db->table('historial_de_servicios h')
            ->select('h.id_historialservicios, c.id_cliente,
                COALESCE(h.precio, s.precio_servicio, 0) AS precio_facturable', false)
            ->join('citas c', 'c.id_citas = h.id_citas')
            ->join('servicio s', 's.id_servicio = h.id_servicio', 'left')
            ->where('c.estado_cita', 'COMPLETADA')
            ->where('h.estado', 'FINALIZADA')
            ->whereIn('h.id_historialservicios', $ids)
            ->whereNotIn('h.id_historialservicios', $subconsulta)
            ->get()->getResultArray();

        if (count($trabajos) !== count($ids)) {
            $this->db->transRollback();
            return ['ok' => false, 'error' => 'Uno de los trabajos ya tiene factura o no pertenece a una cita completada.'];
        }

        $clientes = array_unique(array_column($trabajos, 'id_cliente'));
        if (count($clientes) !== 1) {
            $this->db->transRollback();
            return ['ok' => false, 'error' => 'Una factura solo puede reunir trabajos del mismo cliente.'];
        }

        $total = array_sum(array_map(static fn ($row) => (float) $row['precio_facturable'], $trabajos));
        $orden = 'MIV-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $ok = $this->db->table('facturas')->insert([
            'n_orden' => $orden,
            'fecha' => date('Y-m-d'),
            'total_a_pagar' => $total,
            'servicio_asociado' => null,
            'estado' => 'PENDIENTE',
            'metodo_pago' => null,
            'iva' => 0,
            'id_cliente' => (int) $clientes[0],
            'id_usuario' => $idUsuario,
        ]);

        if (!$ok) {
            $this->db->transRollback();
            return ['ok' => false, 'error' => 'No se pudo crear la factura.'];
        }

        $idFactura = (int) $this->db->insertID();
        foreach ($trabajos as $trabajo) {
            $precio = (float) $trabajo['precio_facturable'];
            $ok = $this->db->table('factura_detalle')->insert([
                'id_facturas' => $idFactura,
                'id_historialservicios' => (int) $trabajo['id_historialservicios'],
                'cantidad' => 1,
                'precio_unitario' => $precio,
                'subtotal' => $precio,
            ]);
            if (!$ok) {
                $this->db->transRollback();
                return ['ok' => false, 'error' => 'No se pudieron guardar todos los detalles; no se creó la factura.'];
            }
        }

        $this->db->transComplete();
        if (!$this->db->transStatus()) {
            return ['ok' => false, 'error' => 'No se pudo completar la factura; no se guardaron cambios parciales.'];
        }

        return ['ok' => true, 'id' => $idFactura];
    }
}