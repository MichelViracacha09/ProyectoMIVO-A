<?= $this->extend('layouts/main') ?>
<?= $this->section('contenido') ?>
<div class="d-flex justify-content-between align-items-center mb-4">
    <div><h2 class="fw-bold text-primary mb-1">Factura <?= esc($factura['n_orden']) ?></h2><span class="text-muted"><?= esc($factura['fecha']) ?> · <?= esc($factura['cliente_nombre']) ?></span></div>
    <a href="<?= base_url('facturas') ?>" class="btn btn-outline-secondary">Volver</a>
</div>
<div class="card border-0 shadow-sm mb-3"><div class="card-body">
    <div class="row"><div class="col-md-4"><strong>Estado:</strong> <?= esc($factura['estado']) ?></div>
    <div class="col-md-4"><strong>Método de pago:</strong> <?= esc($factura['metodo_pago'] ?? 'Pendiente') ?></div>
    <div class="col-md-4"><strong>Total:</strong> $<?= number_format((float) $factura['total_a_pagar'], 0, ',', '.') ?></div></div>
</div></div>
<div class="table-responsive bg-white rounded-3 shadow-sm border p-3"><table class="table">
<thead><tr><th>Fecha del trabajo</th><th>Servicio</th><th>Moto</th><th>Técnico</th><th>Subtotal</th></tr></thead>
<tbody><?php foreach ($trabajos as $trabajo): ?><tr>
<td><?= esc($trabajo['fecha_servicio'] ?? '—') ?></td><td><?= esc($trabajo['servicio_nombre'] ?? '—') ?></td>
<td><?= esc($trabajo['placa'] ?? '—') ?></td><td><?= esc($trabajo['tecnico'] ?? '—') ?></td>
<td>$<?= number_format((float) $trabajo['subtotal'], 0, ',', '.') ?></td>
</tr><?php endforeach; ?></tbody></table></div>
<?php if (puede('facturas', 'editar') && $factura['estado'] === 'PENDIENTE'): ?>
<div class="card border-0 shadow-sm mt-4"><div class="card-body">
    <h5>Actualizar factura</h5>
    <form method="post" action="<?= base_url('facturas/update/' . $factura['id_facturas']) ?>" class="d-flex flex-wrap gap-2 align-items-end">
        <?= csrf_field() ?>
        <div><label class="form-label">Método de pago</label><select class="form-select" name="metodo_pago" required>
            <option value="">Seleccionar</option><?php foreach ($metodosPago as $metodo): ?><option value="<?= esc($metodo) ?>"><?= esc($metodo) ?></option><?php endforeach; ?>
        </select></div>
        <button class="btn btn-success" name="estado" value="PAGADA">Marcar pagada</button>
        <button class="btn btn-outline-danger" name="estado" value="ANULADA" formnovalidate onclick="return confirm('¿Anular esta factura?')">Anular</button>
    </form>
</div></div>
<?php endif; ?>
<?= $this->endSection() ?>