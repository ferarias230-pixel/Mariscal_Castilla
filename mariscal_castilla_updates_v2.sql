-- ============================================================
-- mariscal_castilla_updates_v2.sql
-- Ejecuta este script DESPUÉS de mariscal_castilla.sql y de
-- mariscal_castilla_updates.sql (en ese orden).
--
-- Contiene:
--   1) Comentarios públicos simplificados (nombre + correo + mensaje),
--      ya no exigen un usuario registrado.
--   2) Eliminación del rol "docente" (login/roles de usuario).
--      NOTA: la tabla `docentes` (plana docente que se muestra en
--      "Informacion") NO se toca, es un directorio de personal,
--      no un rol de acceso al sistema.
-- ============================================================

USE `mariscal`;

-- ------------------------------------------------------------
-- 1) COMENTARIOS PÚBLICOS SIMPLIFICADOS
--    Se agregan `nombre` y `correo` para que cualquier visitante
--    pueda comentar sin necesidad de una cuenta. `id_usuario` e
--    `id_publicacion` pasan a ser opcionales.
-- ------------------------------------------------------------
ALTER TABLE `comentarios`
  DROP FOREIGN KEY `fk_comentarios_usuario`;

ALTER TABLE `comentarios`
  ADD COLUMN `nombre` varchar(150) NOT NULL DEFAULT '' AFTER `id`,
  ADD COLUMN `correo` varchar(150) NOT NULL DEFAULT '' AFTER `nombre`,
  MODIFY `id_usuario` int(11) NULL,
  MODIFY `id_publicacion` int(11) NULL;

ALTER TABLE `comentarios`
  ADD CONSTRAINT `fk_comentarios_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Ya no queremos un valor por defecto vacío hacia adelante,
-- solo se usó para poder agregar la columna sin romper filas viejas.
ALTER TABLE `comentarios`
  ALTER `nombre` DROP DEFAULT,
  ALTER `correo` DROP DEFAULT;

-- ------------------------------------------------------------
-- 2) ELIMINAR EL ROL "docente"
--    No existen usuarios con este rol en los datos de ejemplo,
--    por eso es seguro borrarlo directamente.
-- ------------------------------------------------------------
DELETE FROM `roles` WHERE `nombre_rol` = 'docente';
