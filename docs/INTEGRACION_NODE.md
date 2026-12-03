# Integración MIVO (CodeIgniter 4 + módulo técnico Node.js)

Ambos módulos comparten la base mivo_db. El backend Node debe usar sus propias variables locales de conexión y apuntar a esta base; no debe crear ni usar una base paralela para los datos de MIVO.

## Esquema compartido

La exportación vigente contiene 18 tablas y la vista vista_acceso_tecnico. Las relaciones de trabajo son:

- citas pertenece a un cliente y referencia servicio, moto y técnico.
- historial_de_servicios referencia la cita, moto, servicio y técnico. Los campos de texto (cliente, servicio, placa_moto, tecnico_responsable) sirven como copia histórica legible; se deben guardar también los IDs relacionados.
- CodeIgniter genera las facturas desde uno o varios trabajos del historial.
- La migración CreateFacturaDetalle crea factura_detalle para enlazar cada factura con sus trabajos y conservar el precio cobrado.

## Contrato para registrar un servicio desde Node

Al terminar una cita, Node debe ejecutar una transacción:

1. Verificar que la cita exista, esté asignada al técnico y no esté cancelada ni completada.
2. Crear un registro en historial_de_servicios con id_citas, id_moto, id_servicio, id_tecnico, fecha, precio acordado, estado final, repuestos usados y los textos históricos.
3. Marcar la cita como COMPLETADA.
4. Confirmar la transacción; ante cualquier error, revertir ambos cambios.

No se debe crear una factura desde Node. El módulo de facturación en CodeIgniter permite seleccionar trabajos de citas completadas que aún no estén facturados y guarda el total y el detalle en una transacción.

## Estados compartidos

Estados de cita válidos: PENDIENTE, CONFIRMADA, COMPLETADA, CANCELADA. Una cita completada o cancelada no se debe editar como si siguiera activa. El historial se conserva para auditoría; las facturas se marcan PAGADA o ANULADA, no se eliminan físicamente.

## Primera instalación del módulo de facturación

Haz una copia de seguridad de mivo_db antes del cambio. Con la conexión válida en el archivo local .env, ejecuta desde la raíz del proyecto:

    php spark migrate

La migración solo agrega factura_detalle y sus claves foráneas hacia facturas e historial_de_servicios. No elimina tablas ni modifica los registros existentes. No ejecutes la importación completa del SQL sobre una base que ya esté en uso.

## Conexión y credenciales

En desarrollo, ambos proyectos deben apuntar a localhost:3306 y a mivo_db, usando credenciales locales. No subir .env, contraseñas ni exportaciones con datos reales a GitHub. Para despliegue, crear un usuario MySQL limitado a la base MIVO en vez de compartir la cuenta root.

## API disponible

CodeIgniter conserva una API REST de lectura (GET citas, GET motos, GET clientes) con token Bearer. El módulo Node que usa conexión directa a MySQL no necesita llamar a esas rutas para registrar el historial; si en el futuro se migra a API, se deben agregar endpoints de escritura protegidos y validar el flujo transaccional.