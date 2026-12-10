<?php

namespace App\Models;

use CodeIgniter\Model;

class HistorialServicioModel extends Model
{
    protected $table = 'historial_de_servicios';
    protected $primaryKey = 'id_historialservicios';
    protected $returnType = 'array';
    protected $allowedFields = [
        'servicio', 'cliente', 'precio', 'fecha', 'estado', 'placa_moto',
        'tecnico_responsable', 'repuestos_utilizados', 'metodo_pago',
        'tipo_servicio_realizado', 'id_citas', 'id_moto', 'id_servicio', 'id_tecnico',
    ];
    protected $useTimestamps = false;

    public function filtrar(array $f, ?int $idCliente = null): static
    {
        $this->select('historial_de_servicios.*,
                citas.id_cliente, cliente.nombre_completo AS cliente_nombre,
                COALESCE(historial_de_servicios.servicio, servicio.nombre_servicio) AS servicio_nombre,
                COALESCE(historial_de_servicios.placa_moto, moto.placa) AS placa,
                COALESCE(historial_de_servicios.tecnico_responsable, tecnico.nombre_completo) AS tecnico_nombre', false)
            ->join('citas', 'citas.id_citas = historial_de_servicios.id_citas')
            ->join('cliente', 'cliente.id_cliente = citas.id_cliente')
            ->join('servicio', 'servicio.id_servicio = historial_de_servicios.id_servicio', 'left')
            ->join('moto', 'moto.id_moto = historial_de_servicios.id_moto', 'left')
            ->join('tecnico', 'tecnico.id_tecnico = historial_de_servicios.id_tecnico', 'left');

        if ($idCliente !== null) {
            $this->where('citas.id_cliente', $idCliente);
        }
        if (!empty($f['estado'])) {
            $this->where('historial_de_servicios.estado', $f['estado']);
        }
        if (!empty($f['q'])) {
            $this->groupStart()
                ->like('cliente.nombre_completo', $f['q'])
                ->orLike('servicio.nombre_servicio', $f['q'])
                ->orLike('historial_de_servicios.placa_moto', $f['q'])
                ->orLike('moto.placa', $f['q'])
                ->orLike('tecnico.nombre_completo', $f['q'])
                ->groupEnd();
        }

        return $this->orderBy('historial_de_servicios.fecha', 'DESC')
            ->orderBy('historial_de_servicios.id_historialservicios', 'DESC');
    }

    public function getDetalle(int $id, ?int $idCliente = null): ?array
    {
        $this->filtrar([], $idCliente)->where('historial_de_servicios.id_historialservicios', $id);
        return $this->first();
    }
}