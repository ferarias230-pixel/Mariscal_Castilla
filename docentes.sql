-- ============================================================
-- docentes.sql
-- Crea la tabla `docentes` para mostrar la plana docente en la
-- página pública "Gobierno Institucional" y para administrarla
-- desde el Panel de Control (reemplaza la sección "Etiquetas").
-- Ejecútala en phpMyAdmin, dentro de la base `mariscal`.
-- ============================================================

USE `mariscal`;

CREATE TABLE IF NOT EXISTS `docentes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `celular` varchar(20) NOT NULL,
  `cargo` varchar(150) DEFAULT NULL,
  `foto_url` varchar(255) DEFAULT NULL,
  `estado` enum('activo','inactivo') DEFAULT 'activo',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Migra también instalaciones creadas con una versión anterior del script.
ALTER TABLE `docentes`
  ADD COLUMN IF NOT EXISTS `foto_url` varchar(255) DEFAULT NULL AFTER `cargo`;
