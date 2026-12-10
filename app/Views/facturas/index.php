<?= $this->extend('layouts/main') ?>
<?= $this->section('contenido') ?>
<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold text-primary"><i class="bi bi-receipt me-2"></i>Facturas</h2>
    <?php if (puede('facturas', 'crear')): ?>
        <a href="<?= base_url('facturas/new') ?>" class="btn btn-primary"><i class="bi bi-plus-circle me-1"></i>Nueva factura</a>
    <?php endif; ?>
</div>
<form method="get" action="<?= base_url('facturas') ?>" class="row g-2 mb-3">
    <div class="col-md-6"><input class="form-control" name="q" value="<?= esc($filtros['q']) ?>" placeholder="Buscar por orden, cliente o documento"></div>
    <div class="col-md-3"><select class="form-select" name="estado">
        <option value="">Todos los estados</option>
        <?php foreach ($estados as $estado): ?><option value="<?= esc($estado) ?>" <?= $filtros['estado'] === $estado ? 'selected' : '' ?>><?= esc($estado) ?></option><?php endforeach; ?>
    </select></div>
    <div class="col-md-3 d-flex gap-2"><button class="btn btn-outline-primary">Filtrar</button><a class="btn btn-outline-secondary" href="<?= base_url('facturas') ?>">Limpiar</a></div>
</form>
<?php if (empty($facturas)): ?>
    <div class="alert alert-info">Todavía no hay facturas. Se pueden crear cuando Node registre trabajos de citas completadas en el historial.</div>
<?php else: ?>
<div class="table-responsive bg-white rounded-3 shadow-sm border p-3"><table class="table align-middle mb-0">
    <thead><tr><th>Orden</th><th>Fecha</th><th>Cliente</th><th>Trabajos</th><th>Total</th><th>Estado</th><th></th></tr></thead>
    <tbody><?php foreach ($facturas as $factura): ?><tr>
        <td class="fw-bold"><?= esc($factura['n_orden']) ?></td>
        <td><?= esc($factura['fecha']) ?></td>
        <td><?= esc($factura['cliente_nombre']) ?></td>
        <td><?= (int) $factura['trabajos'] ?></td>
        <td>$<?= number_format((float) $factura['total_a_pagar'], 0, ',', '.') ?></td>
        <td><span class="badge text-bg-<?= $factura['estado'] === 'PAGADA' ? 'success' : ($factura['estado'] === 'ANULADA' ? 'secondary' : 'warning') ?>"><?= esc($factura['estado']) ?></span></td>
        <td class="text-end"><a class="btn btn-sm btn-outline-primary" href="<?= base_url('facturas/show/' . $factura['id_facturas']) ?>">Ver</a></td>
    </tr><?php endforeach; ?></tbody>
</table></div>
<div class="mt-3"><?= $pager->links() ?></div>
<?php endif; ?>
<?= $this->endSection() ?>