<?php

namespace App\Controllers;

use App\Models\HistorialServicioModel;

class Historial extends BaseController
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
        $model = new HistorialServicioModel();
        $filtros = [
            'q' => trim((string) $this->request->getGet('q')),
            'estado' => trim((string) $this->request->getGet('estado')),
        ];

        return view('historial/index', [
            'titulo' => 'Historial de servicios',
            'historiales' => $model->filtrar($filtros, $this->clienteScope())->paginate(15),
            'pager' => $model->pager,
            'filtros' => $filtros,
        ]);
    }

    public function show($id)
    {
        $historial = (new HistorialServicioModel())->getDetalle((int) $id, $this->clienteScope());
        if (!$historial) {
            return redirect()->to('/historial')->with('error', 'Registro de historial no encontrado.');
        }

        return view('historial/show', [
            'titulo' => 'Detalle del servicio realizado',
            'historial' => $historial,
        ]);
    }
}