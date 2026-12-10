-- MIVO schema snapshot generated from the current MySQL 8 dump.
-- Contains 18 table definitions, the technical-access view, and non-personal reference/catalog seeds.
-- Personal records and password hashes are excluded. No DROP statements are included.
-- For an existing database, use CodeIgniter migrations instead of importing this bootstrap script.
CREATE DATABASE IF NOT EXISTS mivo_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mivo_db;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
CREATE TABLE IF NOT EXISTS `administrador` (
  `id_administrador` int NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(150) NOT NULL,
  `usuario_login` varchar(50) NOT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `permisos_asignados` varchar(255) DEFAULT NULL,
  `ultimo_acceso` datetime DEFAULT NULL,
  `id_usuario` int NOT NULL,
  PRIMARY KEY (`id_administrador`),
  UNIQUE KEY `usuario_login` (`usuario_login`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `fk_admin_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `citas` (
  `id_citas` int NOT NULL AUTO_INCREMENT,
  `fecha_cita` date NOT NULL,
  `hora_cita` time NOT NULL,
  `servicio_a_realizar` varchar(255) DEFAULT NULL,
  `estado_cita` varchar(30) NOT NULL DEFAULT 'PENDIENTE',
  `fecha_creacion_cita` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_cliente` int NOT NULL,
  `id_servicio` int NOT NULL,
  `id_moto` int DEFAULT NULL,
  `id_tecnico` int DEFAULT NULL,
  `estado_reparacion` varchar(30) DEFAULT NULL,
  `fecha_inicio_reparacion` datetime DEFAULT NULL,
  `fecha_fin_reparacion` datetime DEFAULT NULL,
  PRIMARY KEY (`id_citas`),
  KEY `fk_citas_cliente` (`id_cliente`),
  KEY `fk_citas_servicio` (`id_servicio`),
  KEY `fk_citas_moto` (`id_moto`),
  KEY `fk_citas_tecnico` (`id_tecnico`),
  CONSTRAINT `fk_citas_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`),
  CONSTRAINT `fk_citas_moto` FOREIGN KEY (`id_moto`) REFERENCES `moto` (`id_moto`),
  CONSTRAINT `fk_citas_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`),
  CONSTRAINT `fk_citas_tecnico` FOREIGN KEY (`id_tecnico`) REFERENCES `tecnico` (`id_tecnico`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `cliente` (
  `id_cliente` int NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(150) NOT NULL,
  `numero_identificacion` varchar(30) NOT NULL,
  `numero_celular` varchar(20) DEFAULT NULL,
  `correo_electronico` varchar(150) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `id_estado_cliente` int NOT NULL,
  `id_identificacion` int NOT NULL,
  `id_usuario` int DEFAULT NULL,
  PRIMARY KEY (`id_cliente`),
  UNIQUE KEY `numero_identificacion` (`numero_identificacion`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  KEY `fk_cliente_estado` (`id_estado_cliente`),
  KEY `fk_cliente_tipoid` (`id_identificacion`),
  CONSTRAINT `fk_cliente_estado` FOREIGN KEY (`id_estado_cliente`) REFERENCES `estado_cliente` (`id_estado_cliente`),
  CONSTRAINT `fk_cliente_tipoid` FOREIGN KEY (`id_identificacion`) REFERENCES `tipo_identificacion` (`id_identificacion`),
  CONSTRAINT `fk_cliente_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `estado_cliente` (
  `id_estado_cliente` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'ACTIVO',
  PRIMARY KEY (`id_estado_cliente`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `facturas` (
  `id_facturas` int NOT NULL AUTO_INCREMENT,
  `n_orden` varchar(30) NOT NULL,
  `fecha` date NOT NULL,
  `total_a_pagar` decimal(12,2) NOT NULL,
  `servicio_asociado` varchar(150) DEFAULT NULL,
  `estado` varchar(30) NOT NULL DEFAULT 'PENDIENTE',
  `metodo_pago` varchar(50) DEFAULT NULL,
  `iva` decimal(5,2) DEFAULT NULL,
  `factura_electronica` varchar(255) DEFAULT NULL,
  `id_cliente` int NOT NULL,
  `id_usuario` int NOT NULL,
  PRIMARY KEY (`id_facturas`),
  UNIQUE KEY `n_orden` (`n_orden`),
  KEY `fk_facturas_cliente` (`id_cliente`),
  KEY `fk_facturas_usuario` (`id_usuario`),
  CONSTRAINT `fk_facturas_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`),
  CONSTRAINT `fk_facturas_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `historial_de_servicios` (
  `id_historialservicios` int NOT NULL AUTO_INCREMENT,
  `servicio` varchar(150) DEFAULT NULL,
  `cliente` varchar(150) DEFAULT NULL,
  `precio` decimal(12,2) DEFAULT NULL,
  `fecha` date DEFAULT NULL,
  `estado` varchar(30) DEFAULT NULL,
  `placa_moto` varchar(15) DEFAULT NULL,
  `tecnico_responsable` varchar(150) DEFAULT NULL,
  `repuestos_utilizados` text,
  `metodo_pago` varchar(50) DEFAULT NULL,
  `tipo_servicio_realizado` varchar(100) DEFAULT NULL,
  `id_citas` int NOT NULL,
  `id_moto` int DEFAULT NULL,
  `id_servicio` int DEFAULT NULL,
  `id_tecnico` int DEFAULT NULL,
  PRIMARY KEY (`id_historialservicios`),
  KEY `fk_historial_citas` (`id_citas`),
  KEY `fk_historial_moto` (`id_moto`),
  KEY `fk_historial_servicio` (`id_servicio`),
  KEY `fk_historial_tecnico` (`id_tecnico`),
  CONSTRAINT `fk_historial_citas` FOREIGN KEY (`id_citas`) REFERENCES `citas` (`id_citas`),
  CONSTRAINT `fk_historial_moto` FOREIGN KEY (`id_moto`) REFERENCES `moto` (`id_moto`),
  CONSTRAINT `fk_historial_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`),
  CONSTRAINT `fk_historial_tecnico` FOREIGN KEY (`id_tecnico`) REFERENCES `tecnico` (`id_tecnico`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `modulo` (
  `id_modulo` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `ruta` varchar(100) NOT NULL,
  `icono` varchar(50) DEFAULT 'bi-box',
  `descripcion` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_modulo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `modulo_rol` (
  `id_modulo_rol` int NOT NULL AUTO_INCREMENT,
  `id_modulo` int NOT NULL,
  `id_rol` int NOT NULL,
  `puede_ver` tinyint(1) NOT NULL DEFAULT '1',
  `puede_crear` tinyint(1) NOT NULL DEFAULT '0',
  `puede_editar` tinyint(1) NOT NULL DEFAULT '0',
  `puede_eliminar` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_modulo_rol`),
  KEY `fk_mr_modulo` (`id_modulo`),
  KEY `fk_mr_rol` (`id_rol`),
  CONSTRAINT `fk_mr_modulo` FOREIGN KEY (`id_modulo`) REFERENCES `modulo` (`id_modulo`) ON DELETE CASCADE,
  CONSTRAINT `fk_mr_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `moto` (
  `id_moto` int NOT NULL AUTO_INCREMENT,
  `placa` varchar(15) NOT NULL,
  `linea` varchar(100) DEFAULT NULL,
  `modelo` varchar(50) DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  `cilindraje` varchar(20) DEFAULT NULL,
  `kilometraje` int DEFAULT NULL,
  `tipo_combustible` varchar(50) DEFAULT NULL,
  `proxima_fecha_mantenimiento` date DEFAULT NULL,
  `soat` varchar(50) DEFAULT NULL,
  `numero_tarjeta_propiedad` varchar(50) DEFAULT NULL,
  `observaciones` text,
  `id_cliente` int NOT NULL,
  `id_tipo_servicio` int DEFAULT NULL,
  PRIMARY KEY (`id_moto`),
  UNIQUE KEY `placa` (`placa`),
  KEY `fk_moto_cliente` (`id_cliente`),
  KEY `fk_moto_tiposervicio` (`id_tipo_servicio`),
  CONSTRAINT `fk_moto_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_moto_tiposervicio` FOREIGN KEY (`id_tipo_servicio`) REFERENCES `tipo_servicio` (`id_tipo_servicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `moto_servicio` (
  `id_moto` int NOT NULL,
  `id_servicio` int NOT NULL,
  `fecha_asignacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_moto`,`id_servicio`,`fecha_asignacion`),
  KEY `fk_ms_servicio` (`id_servicio`),
  CONSTRAINT `fk_ms_moto` FOREIGN KEY (`id_moto`) REFERENCES `moto` (`id_moto`),
  CONSTRAINT `fk_ms_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `rol` (
  `id_rol` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_rol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `servicio` (
  `id_servicio` int NOT NULL AUTO_INCREMENT,
  `nombre_servicio` varchar(150) NOT NULL,
  `descripcion_servicio` varchar(255) DEFAULT NULL,
  `precio_servicio` decimal(12,2) NOT NULL,
  `duracion_estimada` varchar(50) DEFAULT NULL,
  `garantia_servicio` varchar(100) DEFAULT NULL,
  `nivel_complejidad` varchar(50) DEFAULT NULL,
  `id_tipo_servicio` int NOT NULL,
  PRIMARY KEY (`id_servicio`),
  KEY `fk_servicio_tiposervicio` (`id_tipo_servicio`),
  CONSTRAINT `fk_servicio_tiposervicio` FOREIGN KEY (`id_tipo_servicio`) REFERENCES `tipo_servicio` (`id_tipo_servicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `sesiones_tecnico` (
  `id_sesion` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_usuario` int NOT NULL,
  `hash_renovacion` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_creacion` datetime NOT NULL,
  `ultima_actividad` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `fecha_revocacion` datetime DEFAULT NULL,
  PRIMARY KEY (`id_sesion`),
  UNIQUE KEY `hash_renovacion` (`hash_renovacion`),
  KEY `idx_sesion_usuario` (`id_usuario`),
  KEY `idx_sesion_expiracion` (`fecha_expiracion`),
  CONSTRAINT `fk_sesion_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taller` (
  `id_taller` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `horario_atencion` varchar(100) DEFAULT NULL,
  `nit` varchar(30) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `correo_electronico` varchar(150) DEFAULT NULL,
  `id_administrador` int NOT NULL,
  PRIMARY KEY (`id_taller`),
  UNIQUE KEY `nit` (`nit`),
  KEY `fk_taller_admin` (`id_administrador`),
  CONSTRAINT `fk_taller_admin` FOREIGN KEY (`id_administrador`) REFERENCES `administrador` (`id_administrador`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `tecnico` (
  `id_tecnico` int NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `numero_identificacion` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `numero_celular` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo_electronico` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `especialidad` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('ACTIVO','INACTIVO') COLLATE utf8mb4_unicode_ci DEFAULT 'ACTIVO',
  `id_usuario` int NOT NULL,
  PRIMARY KEY (`id_tecnico`),
  UNIQUE KEY `numero_identificacion` (`numero_identificacion`),
  UNIQUE KEY `correo_electronico` (`correo_electronico`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `fk_tecnico_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tipo_identificacion` (
  `id_identificacion` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `abreviatura` varchar(10) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_identificacion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `tipo_servicio` (
  `id_tipo_servicio` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_tipo_servicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `usuario` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `hash` varchar(255) NOT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `estado` varchar(20) NOT NULL DEFAULT 'ACTIVO',
  `id_rol` int NOT NULL,
  PRIMARY KEY (`id_usuario`),
  KEY `fk_usuario_rol` (`id_rol`),
  CONSTRAINT `fk_usuario_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
-- Safe reference and service-catalog seed rows
INSERT IGNORE INTO `estado_cliente` VALUES (1,'Activo','Cliente con acceso habilitado','ACTIVO'),(2,'Inactivo','Cliente deshabilitado temporalmente','ACTIVO'),(3,'Bloqueado','Cliente bloqueado por alguna infraccion','ACTIVO');
INSERT IGNORE INTO `modulo` VALUES (1,'Dashboard','home','bi-speedometer2','Vista principal del sistema',1),(2,'Clientes','clientes','bi-people','Gestión de clientes del taller',1),(3,'Motos','motos','bi-scooter','Gestión de motocicletas registradas',1),(4,'Servicios','servicios','bi-tools','Catálogo de servicios del taller',1),(5,'Citas','citas','bi-calendar-check','Agendamiento de citas',1),(6,'Facturas','facturas','bi-receipt','Gestión de facturación',1),(7,'Historial','historial','bi-clock-history','Historial de servicios realizados',1);
INSERT IGNORE INTO `modulo_rol` VALUES (1,1,1,1,1,1,1),(2,2,1,1,1,1,1),(3,3,1,1,1,1,1),(4,4,1,1,1,1,1),(5,5,1,1,1,1,1),(6,6,1,1,1,1,1),(7,7,1,1,1,1,1),(8,1,2,1,0,0,0),(9,3,2,1,1,1,0),(10,4,2,1,0,1,0),(11,5,2,1,1,1,0),(12,7,2,1,1,0,0),(13,1,3,1,0,0,0),(14,3,3,1,1,1,0),(15,5,3,1,1,0,0),(16,7,3,1,0,0,0);
INSERT IGNORE INTO `rol` VALUES (1,'Administrador','Control total del sistema del taller'),(2,'Tecnico','Encargado de realizar los servicios y mantenimientos'),(3,'Cliente','Usuario que agenda citas y consulta el estado de su moto');
INSERT IGNORE INTO `servicio` VALUES (1,'Cambio de aceite','Cambio de aceite de motor y filtro',45000.00,NULL,NULL,NULL,1),(2,'Revisión de frenos','Inspección y ajuste del sistema de frenos',60000.00,NULL,NULL,NULL,3),(3,'Cambio de aceite','Cambio de aceite de motor y filtro',45000.00,NULL,NULL,NULL,1),(4,'Revisión de frenos','Inspección y ajuste del sistema de frenos',60000.00,NULL,NULL,NULL,3),(5,'Cambio de pastillas de freno','cambiar pastillas de los frenos que lo requieran ',10000.00,'00:20','2 días','Bajo',2);
INSERT IGNORE INTO `tipo_identificacion` VALUES (1,'Cedula de Ciudadania','CC','Documento de identidad para ciudadanos colombianos'),(2,'Tarjeta de Identidad','TI','Documento para menores de edad'),(3,'Cedula de Extranjeria','CE','Documento para extranjeros residentes'),(4,'Pasaporte','PAS','Documento de identidad internacional');
INSERT IGNORE INTO `tipo_servicio` VALUES (1,'Mantenimiento preventivo','Revision periodica para prevenir fallas'),(2,'Mantenimiento correctivo','Reparacion de fallas ya presentadas'),(3,'Diagnostico general','Revision completa del estado de la moto');
SET FOREIGN_KEY_CHECKS = 1;

CREATE OR REPLACE VIEW vista_acceso_tecnico AS
SELECT u.id_usuario, u.hash, t.id_tecnico
FROM usuario AS u
INNER JOIN tecnico AS t ON t.id_usuario = u.id_usuario
WHERE u.id_rol = 2 AND u.estado = 'ACTIVO' AND t.estado = 'ACTIVO';
