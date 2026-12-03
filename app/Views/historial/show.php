<?= $this->extend('layouts/main') ?>
<?= $this->section('contenido') ?>
<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold text-primary">Servicio realizado #<?= (int) $historial['id_historialservicios'] ?></h2>
    <a href="<?= base_url('historial') ?>" class="btn btn-outline-secondary">Volver</a>
</div>
<div class="card border-0 shadow-sm"><div class="card-body"><dl class="row mb-0">
    <dt class="col-sm-3">Fecha</dt><dd class="col-sm-9"><?= esc($historial['fecha'] ?? '—') ?></dd>
    <dt class="col-sm-3">Cliente</dt><dd class="col-sm-9"><?= esc($historial['cliente_nombre'] ?? $historial['cliente'] ?? '—') ?></dd>
    <dt class="col-sm-3">Servicio</dt><dd class="col-sm-9"><?= esc($historial['servicio_nombre'] ?? '—') ?></dd>
    <dt class="col-sm-3">Moto</dt><dd class="col-sm-9"><?= esc($historial['placa'] ?? $historial['placa_moto'] ?? '—') ?></dd>
    <dt class="col-sm-3">Técnico</dt><dd class="col-sm-9"><?= esc($historial['tecnico_nombre'] ?? $historial['tecnico_responsable'] ?? '—') ?></dd>
    <dt class="col-sm-3">Estado</dt><dd class="col-sm-9"><?= esc($historial['estado'] ?? '—') ?></dd>
    <dt class="col-sm-3">Precio registrado</dt><dd class="col-sm-9">$<?= number_format((float) ($historial['precio'] ?? 0), 0, ',', '.') ?></dd>
    <dt class="col-sm-3">Repuestos</dt><dd class="col-sm-9"><?= esc($historial['repuestos_utilizados'] ?? '—') ?></dd>
    <dt class="col-sm-3">Cita</dt><dd class="col-sm-9"><?= (int) $historial['id_citas'] ?></dd>
</dl></div></div>
<?= $this->endSection() ?>