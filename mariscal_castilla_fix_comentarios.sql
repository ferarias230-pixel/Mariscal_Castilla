-- ============================================================
-- mariscal_castilla_fix_comentarios.sql
--
-- Este script es SEGURO DE EJECUTAR VARIAS VECES: revisa el estado
-- actual de la tabla `comentarios` antes de cada cambio, así que
-- no importa si ya corriste antes mariscal_castilla_updates_v2.sql
-- parcialmente o nunca lo corriste.
--
-- Qué hace:
--   1) Agrega las columnas `nombre` y `correo` si no existen.
--   2) Hace que `id_usuario` e `id_publicacion` sean opcionales
--      (para que cualquier visitante pueda comentar sin cuenta).
--   3) Deja la llave foránea hacia `usuarios` en modo
--      "ON DELETE SET NULL" para que no truene si se borra un
--      usuario que tiene comentarios.
--
-- Ejecuta esto en phpMyAdmin -> pestaña SQL, sobre la base `mariscal`.
-- ============================================================

USE `mariscal`;

DELIMITER $$

DROP PROCEDURE IF EXISTS `fix_comentarios` $$
CREATE PROCEDURE `fix_comentarios`()
BEGIN
  -- 1) Columna `nombre`
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comentarios' AND COLUMN_NAME = 'nombre'
  ) THEN
    ALTER TABLE `comentarios` ADD COLUMN `nombre` VARCHAR(150) NOT NULL DEFAULT '' AFTER `id`;
  END IF;

  -- 2) Columna `correo`
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comentarios' AND COLUMN_NAME = 'correo'
  ) THEN
    ALTER TABLE `comentarios` ADD COLUMN `correo` VARCHAR(150) NOT NULL DEFAULT '' AFTER `nombre`;
  END IF;

  -- 3) Quitar la llave foránea vieja hacia usuarios (si existe con ese nombre)
  IF EXISTS (
    SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comentarios'
      AND CONSTRAINT_NAME = 'fk_comentarios_usuario' AND CONSTRAINT_TYPE = 'FOREIGN KEY'
  ) THEN
    ALTER TABLE `comentarios` DROP FOREIGN KEY `fk_comentarios_usuario`;
  END IF;

  -- 4) id_usuario / id_publicacion opcionales
  ALTER TABLE `comentarios` MODIFY `id_usuario` INT(11) NULL;
  ALTER TABLE `comentarios` MODIFY `id_publicacion` INT(11) NULL;

  -- 5) Volver a crear la llave foránea, ahora con ON DELETE SET NULL
  ALTER TABLE `comentarios`
    ADD CONSTRAINT `fk_comentarios_usuario`
      FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`)
      ON DELETE SET NULL ON UPDATE CASCADE;

  -- 6) Quitar el DEFAULT '' de nombre/correo (solo se usó para poder
  --    agregar la columna sin romper filas antiguas)
  ALTER TABLE `comentarios` ALTER `nombre` DROP DEFAULT;
  ALTER TABLE `comentarios` ALTER `correo` DROP DEFAULT;
END $$

DELIMITER ;

CALL `fix_comentarios`();
DROP PROCEDURE IF EXISTS `fix_comentarios`;
