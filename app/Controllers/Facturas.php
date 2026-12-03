<?php

namespace App\Controllers;

use App\Models\FacturaModel;

class Facturas extends BaseController
{
    private function clienteScope(): ?int
    {
        if (session()->get('es_admin')) {
            return null;
        }
        $id = (int) session()->get('id_cliente');
        return $id > 0 ? $id : -1;
    }

    public function index()
    {
        $model = new FacturaModel();
        $filtros = [
            'q' => trim((string) $this->request->getGet('q')),
            'estado' => (string) $this->request->getGet('estado'),
        ];

        return view('facturas/index', [
            'titulo' => 'Facturas',
            'facturas' => $model->filtrar($filtros, $this->clienteScope())->paginate(15),
            'pager' => $model->pager,
            'filtros' => $filtros,
            'estados' => FacturaModel::ESTADOS,
        ]);
    }

    public function create()
    {
        return view('facturas/create', [
            'titulo' => 'Nueva factura',
            'trabajos' => (new FacturaModel())->getHistorialDisponible(),
        ]);
    }

    public function store()
    {
        if (!session()->get('es_admin')) {
            return redirect()->to('/facturas')->with('error', 'Solo un administrador puede emitir facturas.');
        }
        $ids = $this->request->getPost('historiales');
        $resultado = (new FacturaModel())->crearDesdeHistorial(
            is_array($ids) ? $ids : [],
            (int) session()->get('user_id')
        );

        if (!$resultado['ok']) {
            return redirect()->back()->withInput()->with('error', $resultado['error']);
        }

        return redirect()->to('/facturas/show/' . $resultado['id'])->with('success', 'Factura creada desde el historial de servicios.');
    }

    public function show($id)
    {
        $model = new FacturaModel();
        $factura = $model->getDetalle((int) $id, $this->clienteScope());
        if (!$factura) {
            return redirect()->to('/facturas')->with('error', 'Factura no encontrada.');
        }

        return view('facturas/show', [
            'titulo' => 'Detalle de factura',
            'factura' => $factura,
            'trabajos' => $model->getTrabajos((int) $id),
            'metodosPago' => FacturaModel::METODOS_PAGO,
        ]);
    }

    public function update($id)
    {
        if (!session()->get('es_admin')) {
            return redirect()->to('/facturas')->with('error', 'Solo un administrador puede actualizar facturas.');
        }

        $model = new FacturaModel();
        $factura = $model->find((int) $id);
        if (!$factura) {
            return redirect()->to('/facturas')->with('error', 'Factura no encontrada.');
        }
        if (strtoupper($factura['estado']) !== 'PENDIENTE') {
            return redirect()->to('/facturas/show/' . $id)->with('error', 'Solo se puede actualizar una factura pendiente.');
        }

        $estado = strtoupper(trim((string) $this->request->getPost('estado')));
        $metodo = trim((string) $this->request->getPost('metodo_pago'));
        if (!in_array($estado, ['PAGADA', 'ANULADA'], true)) {
            return redirect()->back()->with('error', 'Estado de factura no válido.');
        }
        if ($estado === 'PAGADA' && !in_array($metodo, FacturaModel::METODOS_PAGO, true)) {
            return redirect()->back()->with('error', 'Selecciona un método de pago válido.');
        }

        $model->update((int) $id, [
            'estado' => $estado,
            'metodo_pago' => $estado === 'PAGADA' ? $metodo : null,
        ]);

        return redirect()->to('/facturas/show/' . $id)->with('success', $estado === 'PAGADA' ? 'Factura marcada como pagada.' : 'Factura anulada.');
    }
}