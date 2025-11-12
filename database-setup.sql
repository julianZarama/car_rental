-- Reemplazando con el esquema real de la base de datos con datos
CREATE DATABASE IF NOT EXISTS if0_40360673_automoviles;
USE if0_40360673_automoviles;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- Tabla de géneros
CREATE TABLE IF NOT EXISTS `generos` (
  `id` tinyint(4) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(30) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `generos` (`id`, `nombre`) VALUES
(1, 'Masculino'),
(2, 'Femenino');

-- Tabla de roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id` tinyint(4) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `roles` (`id`, `nombre`) VALUES
(1, 'admin'),
(2, 'cliente');

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL UNIQUE,
  `contrasena` varchar(255) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `nacionalidad` varchar(80) DEFAULT NULL,
  `genero` tinyint(4) DEFAULT NULL,
  `rol` tinyint(4) DEFAULT 2,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `codigo_verificacion` varchar(100) DEFAULT NULL,
  `creado_en` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_genero` (`genero`),
  KEY `idx_rol` (`rol`),
  FOREIGN KEY (`genero`) REFERENCES `generos` (`id`) ON DELETE SET NULL,
  FOREIGN KEY (`rol`) REFERENCES `roles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `contrasena`, `telefono`, `direccion`, `nacionalidad`, `genero`, `rol`, `activo`, `codigo_verificacion`, `creado_en`) VALUES
(3, 'jose alejandro idrobo dorado', 'josealejo3228@gmail.com', '$2y$10$08DP.88ZET04dhi4dX8i8eAAz52Osgrk7616yJFh9u04/3hd.kd1.', '3152282763', 'manzana 4 #4-11', 'colombia', 1, 2, 1, 'd5be5afdbed0507cacce19f971cdd682', '2025-11-07 17:33:08'),
(4, 'jose', 'joseidrobo@unicomfacauca.edu.co', '$2y$10$7pRcyFp9KnClJt5iGwtpe.3fcoXZzN2DPV36x.r3vn9KS.xzHkPjG', '31234567890', 'cra1', 'colombia', 1, 2, 1, 'a8d234665285e2b189d7e172da5e210d', '2025-11-07 17:37:34'),
(9, 'admin', 'admin@carrental.com', '$2y$10$S8GwwMyCeWPK6PtyYsUiC.Cp9.5FP9vxxLMHYiK5A74wQP33/5nom', '0000000000000', 'cra1', 'colombia', 1, 1, 1, 'e1e2913cdd90a682a6335de0235835fc', '2025-11-07 17:52:46');

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS `categorias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de vehículos
CREATE TABLE IF NOT EXISTS `vehiculos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `marca` varchar(80) NOT NULL,
  `modelo` varchar(80) NOT NULL,
  `anio` smallint(6) DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `categoria` int(11) DEFAULT NULL,
  `transmision` varchar(50) DEFAULT NULL,
  `combustible` varchar(50) DEFAULT NULL,
  `capacidad` varchar(50) DEFAULT NULL,
  `descripcion` text DEFAULT NULL,
  `estado` varchar(50) DEFAULT 'disponible',
  `creado_en` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_categoria` (`categoria`),
  FOREIGN KEY (`categoria`) REFERENCES `categorias` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de imágenes de vehículos
CREATE TABLE IF NOT EXISTS `imagenes_vehiculos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vehiculo_id` int(11) NOT NULL,
  `nombre_imagen` varchar(255) NOT NULL,
  `orden` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_vehiculo` (`vehiculo_id`),
  FOREIGN KEY (`vehiculo_id`) REFERENCES `vehiculos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de carrito
CREATE TABLE IF NOT EXISTS `carrito` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL,
  `vehiculo_id` int(11) NOT NULL,
  `fecha_recogida` datetime NOT NULL,
  `fecha_devolucion` datetime NOT NULL,
  `creado_en` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_carrito_usuario` (`usuario_id`),
  KEY `idx_carrito_vehiculo` (`vehiculo_id`),
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`vehiculo_id`) REFERENCES `vehiculos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de reservas
CREATE TABLE IF NOT EXISTS `reservas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL,
  `vehiculo_id` int(11) NOT NULL,
  `fecha_recogida` datetime NOT NULL,
  `fecha_devolucion` datetime NOT NULL,
  `costo_total` decimal(10,2) NOT NULL,
  `metodo_pago` varchar(50) DEFAULT NULL,
  `estado` varchar(50) DEFAULT 'confirmada',
  `creado_en` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reserva_usuario` (`usuario_id`),
  KEY `idx_reserva_vehiculo` (`vehiculo_id`),
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`vehiculo_id`) REFERENCES `vehiculos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de sobrecostos
CREATE TABLE IF NOT EXISTS `sobrecostos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `descripcion` varchar(255) NOT NULL,
  `reserva_id` int(11) NOT NULL,
  `monto` decimal(10,2) DEFAULT 0.00,
  PRIMARY KEY (`id`),
  KEY `idx_sobrecostos_reserva` (`reserva_id`),
  FOREIGN KEY (`reserva_id`) REFERENCES `reservas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Tabla de cupones
CREATE TABLE IF NOT EXISTS `cupones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(100) NOT NULL UNIQUE,
  `descuento` decimal(5,2) NOT NULL,
  `fecha_inicio` date DEFAULT NULL,
  `fecha_fin` date DEFAULT NULL,
  `activo` tinyint(4) DEFAULT 1,
  `fecha_creacion` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

COMMIT;
