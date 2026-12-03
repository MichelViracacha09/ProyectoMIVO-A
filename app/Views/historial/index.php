<?= $this->extend('layouts/main') ?>
<?= $this->section('contenido') ?>
<div class="d-flex justify-content-between align-items-center mb-4"><h2 class="fw-bold text-primary"><i class="bi bi-clock-history me-2"></i>Historial de servicios</h2></div>
<form method="get" action="<?= base_url('historial') ?>" class="row g-2 mb-3">
    <div class="col-md-8"><input class="form-control" name="q" value="<?= esc($filtros['q']) ?>" placeholder="Buscar cliente, servicio, placa o técnico"></div>
    <div class="col-md-4 d-flex gap-2"><button class="btn btn-outline-primary">Buscar</button><a class="btn btn-outline-secondary" href="<?= base_url('historial') ?>">Limpiar</a></div>
</form>
<?php if (empty($historiales)): ?>
    <div class="alert alert-info">No hay servicios registrados. Cuando el módulo técnico termine una cita, aparecerá aquí.</div>
<?php else: ?>
<div class="table-responsive bg-white rounded-3 shadow-sm border p-3"><table class="table align-middle">
<thead><tr><th>Fecha</th><th>Cliente</th><th>Servicio</th><th>Moto</th><th>Técnico</th><th>Estado</th><th></th></tr></thead>
<tbody><?php foreach ($historiales as $h): ?><tr>
<td><?= esc($h['fecha'] ?? '—') ?></td><td><?= esc($h['cliente_nombre'] ?? $h['cliente'] ?? '—') ?></td>
<td><?= esc($h['servicio_nombre'] ?? '—') ?></td><td><?= esc($h['placa'] ?? '—') ?></td>
<td><?= esc($h['tecnico_nombre'] ?? $h['tecnico_responsable'] ?? '—') ?></td><td><?= esc($h['estado'] ?? '—') ?></td>
<td class="text-end"><a class="btn btn-sm btn-outline-primary" href="<?= base_url('historial/show/' . $h['id_historialservicios']) ?>">Ver</a></td>
</tr><?php endforeach; ?></tbody></table></div>
<div class="mt-3"><?= $pager->links() ?></div>
<?php endif; ?>
<?= $this->endSection() ?>