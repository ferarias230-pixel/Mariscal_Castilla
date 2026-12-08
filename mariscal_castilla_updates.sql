-- ============================================================
-- mariscal_castilla_updates.sql
-- Ejecuta este script DESPUÉS de importar mariscal_castilla.sql
-- Agrega lo necesario para conectar la base de datos con la web:
--   1) Tabla configuracion_sitio (reemplaza el uso de Firebase)
--   2) Un usuario administrador de prueba
--   3) Un usuario estudiante de prueba
-- ============================================================

USE `mariscal`;

-- ------------------------------------------------------------
-- 1) Tabla para guardar la configuración global del sitio
--    (textos, colores, etc.) que antes se guardaba en Firebase
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `configuracion_sitio` (
  `id` int(11) NOT NULL,
  `datos` longtext NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 2) Usuario ADMINISTRADOR de prueba
--    correo: admin@castilla.edu.pe
--    clave : 998877
--    (la contraseña ya está encriptada con scrypt, NO es texto plano)
-- ------------------------------------------------------------
INSERT INTO `usuarios` (`nombre`, `apellido`, `correo`, `contrasena_hash`, `id_rol`, `estado`)
VALUES (
  'Administrador',
  'Sistema',
  'admin@castilla.edu.pe',
  'fa084a4811f59493011c86ec8ab99000:e759963f5adc29f94234da471c99713a9d55c70ffb5ccd2bb41b6e6162d12e518f5c5f4ecbcd991c340f0ef1d3076a6cf94814c2495eab1c96e445073b40b31c',
  1,
  'activo'
);

-- ------------------------------------------------------------
-- 3) Usuario ESTUDIANTE de prueba (para probar el login normal)
--    correo: demo@castilla.edu.pe
--    clave : demo123
-- ------------------------------------------------------------
INSERT INTO `usuarios` (`nombre`, `apellido`, `correo`, `contrasena_hash`, `id_rol`, `estado`)
VALUES (
  'Estudiante',
  'Demo',
  'demo@castilla.edu.pe',
  '623a8721fc2de477514f88b53c61e6d1:5d039b987c941be270b7e06eb675b08c466088b9865c982d1b47d886a4dd5a9fc07a326b33c17c52039cf3a1784bcc39017ccbd5a3c5bd4defb4a31c5d7ced02',
  4,
  'activo'
);

-- ------------------------------------------------------------
-- 4) (Opcional) Una publicación de ejemplo para probar el blog
-- ------------------------------------------------------------
INSERT INTO `publicaciones` (`titulo`, `contenido`, `imagen_url`, `id_usuario`, `estado`, `fecha_publicacion`)
VALUES (
  'Bienvenidos al nuevo portal institucional',
  'Estamos estrenando nuestra nueva plataforma web conectada directamente a la base de datos del colegio.',
  NULL,
  1,
  'publicado',
  NOW()
);
