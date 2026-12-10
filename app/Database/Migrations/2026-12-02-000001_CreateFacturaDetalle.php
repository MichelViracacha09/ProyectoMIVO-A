<?php

use CodeIgniter\Database\Migration;

class CreateFacturaDetalle extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id_factura_detalle' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => false, 'auto_increment' => true],
            'id_facturas' => ['type' => 'INT', 'constraint' => 11],
            'id_historialservicios' => ['type' => 'INT', 'constraint' => 11],
            'cantidad' => ['type' => 'DECIMAL', 'constraint' => '10,2', 'default' => 1.00],
            'precio_unitario' => ['type' => 'DECIMAL', 'constraint' => '12,2', 'default' => 0.00],
            'subtotal' => ['type' => 'DECIMAL', 'constraint' => '12,2', 'default' => 0.00],
        ]);
        $this->forge->addKey('id_factura_detalle', true);
        $this->forge->addKey('id_historialservicios', false, true);
        $this->forge->addForeignKey('id_facturas', 'facturas', 'id_facturas', 'RESTRICT', 'CASCADE', 'fk_fd_factura');
        $this->forge->addForeignKey('id_historialservicios', 'historial_de_servicios', 'id_historialservicios', 'RESTRICT', 'CASCADE', 'fk_fd_historial');
        $this->forge->createTable('factura_detalle', true, ['ENGINE' => 'InnoDB', 'CHARSET' => 'utf8mb4', 'COLLATE' => 'utf8mb4_0900_ai_ci']);
    }

    public function down()
    {
        $this->forge->dropTable('factura_detalle', true);
    }
}