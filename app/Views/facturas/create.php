<?= $this->extend('layouts/main') ?>
<?= $this->section('contenido') ?>
<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold text-primary">Nueva factura</h2>
    <a href="<?= base_url('facturas') ?>" class="btn btn-outline-secondary">Volver</a>
</div>
<div class="alert alert-info">Selecciona uno o varios trabajos terminados del mismo cliente. El valor facturado se toma del precio guardado en el historial.</div>
<?php if (empty($trabajos)): ?>
    <div class="alert alert-warning">No hay trabajos disponibles para facturar. El módulo técnico debe completar la cita y guardar el trabajo en el historial.</div>
<?php else: ?>
<form method="post" action="<?= base_url('facturas/store') ?>">
    <?= csrf_field() ?>
    <div class="table-responsive bg-white rounded-3 shadow-sm border p-3">
        <table class="table align-middle">
            <thead><tr><th></th><th>Fecha</th><th>Cliente</th><th>Servicio</th><th>Placa</th><th>Precio</th></tr></thead>
            <tbody><?php foreach ($trabajos as $trabajo): ?><tr>
                <td><input class="form-check-input" type="checkbox" name="historiales[]" value="<?= (int) $trabajo['id_historialservicios'] ?>"></td>
                <td><?= esc($trabajo['fecha'] ?? '—') ?></td>
                <td><?= esc($trabajo['cliente_nombre']) ?></td>
                <td><?= esc($trabajo['servicio_nombre'] ?? '—') ?></td>
                <td><?= esc($trabajo['placa'] ?? '—') ?></td>
                <td>$<?= number_format((float) $trabajo['precio_facturable'], 0, ',', '.') ?></td>
            </tr><?php endforeach; ?></tbody>
        </table>
    </div>
    <button class="btn btn-primary mt-3" onclick="return confirm('¿Crear la factura con los trabajos seleccionados?')">Crear factura pendiente</button>
</form>
<?php endif; ?>
<?= $this->endSection() ?>