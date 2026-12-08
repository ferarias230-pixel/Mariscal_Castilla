// backend/server.js
// Servidor API en Node "puro" (sin Express) porque el entorno original
// solo trae "mysql2" instalado. Usa únicamente módulos nativos de Node.
//
// Para ejecutarlo:  node backend/server.js
// (requiere Node 18+ y que MariaDB/MySQL esté corriendo con la BD importada)

import http from "http";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { pool, verificarConexion } from "./db.js";
import { hashPassword, verifyPassword } from "./password.js";
import { serverConfig } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Extensiones de imagen que aceptamos para subida local
const EXTENSIONES_IMAGEN_PERMITIDAS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);
const TIPOS_MIME_POR_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

// ------------------------------------------------------------------
// Validación estricta de imagen_url: solo se acepta
//   a) una URL http(s) real que apunte a un archivo de imagen, o
//   b) una ruta local generada por nuestro propio endpoint de subida
//      (siempre con el prefijo "/uploads/").
// Cualquier otro texto plano (sin protocolo, sin extensión de imagen)
// se rechaza para evitar publicaciones con URLs inválidas o basura.
// ------------------------------------------------------------------
function esImagenUrlValida(valor) {
  if (valor === null || valor === undefined || valor === "") return true; // opcional
  const texto = String(valor).trim();

  if (texto.startsWith("/uploads/")) {
    const ext = path.extname(texto).toLowerCase();
    return EXTENSIONES_IMAGEN_PERMITIDAS.has(ext);
  }

  try {
    const parsed = new URL(texto);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const ext = path.extname(parsed.pathname).toLowerCase();
    // Permitimos también URLs de servicios de imágenes sin extensión visible
    // (ej. Unsplash) siempre que tengan un host válido.
    if (ext && !EXTENSIONES_IMAGEN_PERMITIDAS.has(ext)) return false;
    return true;
  } catch {
    return false; // no es una URL válida ni una ruta local de subida -> texto plano, rechazado
  }
}

const ROL_ADMIN = 1; // id del rol "admin" en la tabla `roles`
const ROL_ESTUDIANTE = 4; // id del rol "estudiante" por defecto al registrarse

function enviarJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": serverConfig.corsOrigin,
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

// Quita el hash de contraseña antes de mandar el usuario al frontend
function usuarioPublico(usuario) {
  const { contrasena_hash, ...resto } = usuario;
  return resto;
}

const ENTIDADES = {
  roles: { tabla: "roles", idKey: "id", columnas: ["nombre_rol", "descripcion"] },
  categorias: { tabla: "categorias", idKey: "id", columnas: ["nombre", "descripcion"] },
  docentes: {
    tabla: "docentes",
    idKey: "id",
    columnas: ["nombre", "apellido", "celular", "cargo", "foto_url", "estado"],
  },
  usuarios: {
    tabla: "usuarios",
    idKey: "id",
    columnas: ["nombre", "apellido", "correo", "id_rol", "estado"],
  },
  publicaciones: {
    tabla: "publicaciones",
    idKey: "id",
    columnas: ["titulo", "contenido", "imagen_url", "id_usuario", "estado", "fecha_publicacion"],
  },
  blog_entradas: {
    tabla: "blog_entradas",
    idKey: "id",
    columnas: ["titulo", "contenido", "id_usuario", "estado", "fecha_publicacion"],
  },
  comentarios: {
    tabla: "comentarios",
    idKey: "id",
    // Comentarios públicos simplificados: nombre + correo + mensaje.
    // Ya no requieren un usuario registrado (id_usuario).
    columnas: ["nombre", "correo", "contenido", "id_publicacion"],
  },
  mensajes_contacto: {
    tabla: "mensajes_contacto",
    idKey: "id",
    columnas: ["nombre", "correo", "asunto", "mensaje", "atendido"],
  },
};

// Convierte valores del formulario a un formato que MySQL acepte sin errores
function normalizarValor(entidad, columna, valor) {
  if (columna === "fecha_publicacion") {
    if (!valor) return null;
    // El input datetime-local manda "YYYY-MM-DDTHH:mm" -> MySQL quiere espacio
    const conEspacio = String(valor).replace("T", " ");
    return conEspacio.length === 16 ? `${conEspacio}:00` : conEspacio;
  }
  if (columna === "atendido") {
    return valor ? 1 : 0;
  }
  if (valor === "" || valor === undefined) return null;
  return valor;
}

// Arma { columnas, valores } a partir del body, respetando la lista blanca
function extraerDatos(entidad, body) {
  const def = ENTIDADES[entidad];
  const columnas = [];
  const valores = [];
  for (const col of def.columnas) {
    if (Object.prototype.hasOwnProperty.call(body, col)) {
      columnas.push(col);
      valores.push(normalizarValor(entidad, col, body[col]));
    }
  }
  return { columnas, valores };
}

async function manejarListaEntidad(res, entidad) {
  const def = ENTIDADES[entidad];
  let sql = `SELECT * FROM \`${def.tabla}\``;
  if (def.tabla === "usuarios") sql += " WHERE deleted_at IS NULL";
  if (def.tabla === "publicaciones") sql += " WHERE deleted_at IS NULL";
  sql += ` ORDER BY \`${def.idKey}\` DESC`;

  const [filas] = await pool.query(sql);
  const salida = def.tabla === "usuarios" ? filas.map(usuarioPublico) : filas;
  return enviarJSON(res, 200, salida);
}

async function manejarCrearEntidad(res, entidad, body) {
  const def = ENTIDADES[entidad];

  if (def.tabla === "usuarios") {
    const { nombre, apellido, correo, contrasena, id_rol, estado } = body;
    if (!nombre || !apellido || !correo || !contrasena || !id_rol) {
      return enviarJSON(res, 400, { error: "Nombre, apellido, correo, contraseña y rol son obligatorios." });
    }
    const [existentes] = await pool.query("SELECT id FROM usuarios WHERE correo = ?", [correo]);
    if (existentes.length > 0) {
      return enviarJSON(res, 409, { error: "Ya existe un usuario con ese correo." });
    }
    const hash = hashPassword(contrasena);
    const [resultado] = await pool.query(
      `INSERT INTO usuarios (nombre, apellido, correo, contrasena_hash, id_rol, estado)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, apellido, correo, hash, id_rol, estado || "activo"]
    );
    const [filas] = await pool.query("SELECT * FROM usuarios WHERE id = ?", [resultado.insertId]);
    return enviarJSON(res, 201, usuarioPublico(filas[0]));
  }

  if (def.tabla === "publicaciones" && !esImagenUrlValida(body.imagen_url)) {
    return enviarJSON(res, 400, {
      error: "La imagen debe ser una URL válida (http/https) hacia un archivo de imagen, o subirse como imagen local.",
    });
  }

  if (def.tabla === "docentes" && !esImagenUrlValida(body.foto_url)) {
    return enviarJSON(res, 400, {
      error: "La foto debe ser una URL válida (http/https) hacia un archivo de imagen, o subirse como imagen local.",
    });
  }

  const { columnas, valores } = extraerDatos(entidad, body);
  if (columnas.length === 0) {
    return enviarJSON(res, 400, { error: "No se recibió ningún dato para crear el registro." });
  }
  const placeholders = columnas.map(() => "?").join(", ");
  const nombresColumnas = columnas.map((c) => `\`${c}\``).join(", ");
  const [resultado] = await pool.query(
    `INSERT INTO \`${def.tabla}\` (${nombresColumnas}) VALUES (${placeholders})`,
    valores
  );
  const [filas] = await pool.query(`SELECT * FROM \`${def.tabla}\` WHERE \`${def.idKey}\` = ?`, [resultado.insertId]);
  return enviarJSON(res, 201, filas[0]);
}

async function manejarActualizarEntidad(res, entidad, id, body) {
  const def = ENTIDADES[entidad];

  if (def.tabla === "usuarios" && body.contrasena) {
    body = { ...body, contrasena_hash: hashPassword(body.contrasena) };
  }

  if (def.tabla === "publicaciones" && Object.prototype.hasOwnProperty.call(body, "imagen_url") && !esImagenUrlValida(body.imagen_url)) {
    return enviarJSON(res, 400, {
      error: "La imagen debe ser una URL válida (http/https) hacia un archivo de imagen, o subirse como imagen local.",
    });
  }

  if (def.tabla === "docentes" && Object.prototype.hasOwnProperty.call(body, "foto_url") && !esImagenUrlValida(body.foto_url)) {
    return enviarJSON(res, 400, {
      error: "La foto debe ser una URL válida (http/https) hacia un archivo de imagen, o subirse como imagen local.",
    });
  }

  const columnasPermitidas =
    def.tabla === "usuarios" ? [...def.columnas, "contrasena_hash"] : def.columnas;
  const columnas = [];
  const valores = [];
  for (const col of columnasPermitidas) {
    if (Object.prototype.hasOwnProperty.call(body, col)) {
      columnas.push(col);
      valores.push(normalizarValor(entidad, col, body[col]));
    }
  }

  if (columnas.length === 0) {
    return enviarJSON(res, 400, { error: "No se recibió ningún dato para actualizar." });
  }

  const set = columnas.map((c) => `\`${c}\` = ?`).join(", ");
  const [resultado] = await pool.query(
    `UPDATE \`${def.tabla}\` SET ${set} WHERE \`${def.idKey}\` = ?`,
    [...valores, id]
  );

  if (resultado.affectedRows === 0) {
    return enviarJSON(res, 404, { error: "Registro no encontrado." });
  }

  const [filas] = await pool.query(`SELECT * FROM \`${def.tabla}\` WHERE \`${def.idKey}\` = ?`, [id]);
  const salida = def.tabla === "usuarios" ? usuarioPublico(filas[0]) : filas[0];
  return enviarJSON(res, 200, salida);
}

async function manejarEliminarEntidad(res, entidad, id) {
  const def = ENTIDADES[entidad];

  // Los usuarios se eliminan de forma lógica (soft delete) porque tienen
  // publicaciones, comentarios, etc. asociados mediante llaves foráneas
  if (def.tabla === "usuarios") {
    const [resultado] = await pool.query(
      "UPDATE usuarios SET estado = 'inactivo', deleted_at = NOW() WHERE id = ?",
      [id]
    );
    if (resultado.affectedRows === 0) {
      return enviarJSON(res, 404, { error: "Registro no encontrado." });
    }
    return enviarJSON(res, 200, { ok: true });
  }

  if (def.tabla === "publicaciones") {
    const [resultado] = await pool.query(
      "UPDATE publicaciones SET estado = 'archivado', deleted_at = NOW() WHERE id = ?",
      [id]
    );
    if (resultado.affectedRows === 0) {
      return enviarJSON(res, 404, { error: "Registro no encontrado." });
    }
    return enviarJSON(res, 200, { ok: true });
  }

  const [resultado] = await pool.query(
    `DELETE FROM \`${def.tabla}\` WHERE \`${def.idKey}\` = ?`,
    [id]
  );
  if (resultado.affectedRows === 0) {
    return enviarJSON(res, 404, { error: "Registro no encontrado." });
  }
  return enviarJSON(res, 200, { ok: true });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;

  // Preflight CORS
  if (req.method === "OPTIONS") {
    return enviarJSON(res, 204, {});
  }

  try {
    // ------------------------------------------------------------------
    // POST /api/auth/register  -> crea un usuario nuevo (rol estudiante)
    // ------------------------------------------------------------------
    if (pathname === "/api/auth/register" && req.method === "POST") {
      const { nombre, apellido, correo, contrasena } = await leerCuerpo(req);

      if (!nombre || !apellido || !correo || !contrasena) {
        return enviarJSON(res, 400, { error: "Todos los campos son obligatorios." });
      }

      const [existentes] = await pool.query(
        "SELECT id FROM usuarios WHERE correo = ?",
        [correo]
      );
      if (existentes.length > 0) {
        return enviarJSON(res, 409, { error: "El usuario ya existe." });
      }

      const hash = hashPassword(contrasena);
      const [resultado] = await pool.query(
        `INSERT INTO usuarios (nombre, apellido, correo, contrasena_hash, id_rol, estado)
         VALUES (?, ?, ?, ?, ?, 'activo')`,
        [nombre, apellido, correo, hash, ROL_ESTUDIANTE]
      );

      return enviarJSON(res, 201, {
        id: resultado.insertId,
        nombre,
        apellido,
        correo,
        id_rol: ROL_ESTUDIANTE,
      });
    }

    // ------------------------------------------------------------------
    // POST /api/auth/login  -> valida credenciales contra la tabla usuarios
    // ------------------------------------------------------------------
    if (pathname === "/api/auth/login" && req.method === "POST") {
      const { correo, contrasena } = await leerCuerpo(req);

      const [filas] = await pool.query(
        `SELECT * FROM usuarios WHERE correo = ? AND estado = 'activo' AND deleted_at IS NULL`,
        [correo]
      );
      const usuario = filas[0];

      if (!usuario || !verifyPassword(contrasena, usuario.contrasena_hash)) {
        return enviarJSON(res, 401, { error: "Credenciales inválidas." });
      }

      return enviarJSON(res, 200, { usuario: usuarioPublico(usuario) });
    }

    // ------------------------------------------------------------------
    // POST /api/admin/register -> crea un usuario con rol admin
    //   requiere una "claveMaestra" para evitar que cualquiera se
    //   autoasigne el rol de administrador
    // ------------------------------------------------------------------
    if (pathname === "/api/admin/register" && req.method === "POST") {
      const { nombre, apellido, correo, pin, claveMaestra } = await leerCuerpo(req);

      if (!nombre || !apellido || !correo || !pin || !claveMaestra) {
        return enviarJSON(res, 400, { error: "Todos los campos son obligatorios." });
      }

      if (claveMaestra !== serverConfig.adminSetupKey) {
        return enviarJSON(res, 403, { error: "Clave maestra incorrecta." });
      }

      const [existentes] = await pool.query(
        "SELECT id FROM usuarios WHERE correo = ?",
        [correo]
      );
      if (existentes.length > 0) {
        return enviarJSON(res, 409, { error: "Ya existe un usuario con ese correo." });
      }

      const hash = hashPassword(pin);
      const [resultado] = await pool.query(
        `INSERT INTO usuarios (nombre, apellido, correo, contrasena_hash, id_rol, estado)
         VALUES (?, ?, ?, ?, ?, 'activo')`,
        [nombre, apellido, correo, hash, ROL_ADMIN]
      );

      return enviarJSON(res, 201, {
        id: resultado.insertId,
        nombre,
        apellido,
        correo,
        id_rol: ROL_ADMIN,
      });
    }

    // ------------------------------------------------------------------
    // POST /api/admin/login  -> valida que el usuario exista y tenga rol admin
    // ------------------------------------------------------------------
    if (pathname === "/api/admin/login" && req.method === "POST") {
      const { correo, pin } = await leerCuerpo(req);

      const [filas] = await pool.query(
        `SELECT * FROM usuarios WHERE correo = ? AND id_rol = ? AND estado = 'activo'`,
        [correo, ROL_ADMIN]
      );
      const admin = filas[0];

      if (!admin || !verifyPassword(pin, admin.contrasena_hash)) {
        return enviarJSON(res, 401, { error: "Acceso denegado. Credenciales incorrectas." });
      }

      return enviarJSON(res, 200, { usuario: usuarioPublico(admin) });
    }

    // ------------------------------------------------------------------
    // GET /api/publicaciones -> lista publicaciones ya publicadas
    // ------------------------------------------------------------------
    if (pathname === "/api/publicaciones" && req.method === "GET") {
      const [filas] = await pool.query(
        `SELECT id, titulo, contenido, imagen_url, fecha_publicacion
         FROM publicaciones
         WHERE estado = 'publicado' AND deleted_at IS NULL
         ORDER BY fecha_publicacion DESC`
      );
      return enviarJSON(res, 200, filas);
    }

    // ------------------------------------------------------------------
    // GET /api/docentes -> lista pública de docentes activos (nombre + celular)
    //   usada en la página "Gobierno Institucional" > pestaña Docentes
    // ------------------------------------------------------------------
    if (pathname === "/api/docentes" && req.method === "GET") {
      const [filas] = await pool.query(
        `SELECT id, nombre, apellido, celular, cargo, foto_url
         FROM docentes
         WHERE estado = 'activo'
         ORDER BY apellido ASC, nombre ASC`
      );
      return enviarJSON(res, 200, filas);
    }

    // ------------------------------------------------------------------
    // GET /api/comentarios -> lista los comentarios públicos más recientes
    //   (cuadro simplificado al final de "Últimas Publicaciones")
    // ------------------------------------------------------------------
    if (pathname === "/api/comentarios" && req.method === "GET") {
      const [filas] = await pool.query(
        `SELECT c.id, c.nombre, c.contenido, c.fecha, c.id_publicacion,
                p.titulo AS publicacion_titulo
         FROM comentarios c
         LEFT JOIN publicaciones p ON p.id = c.id_publicacion
         ORDER BY c.fecha DESC
         LIMIT 20`
      );
      return enviarJSON(res, 200, filas);
    }

    // ------------------------------------------------------------------
    // POST /api/comentarios -> crea un comentario público simplificado
    //   (solo nombre, correo y mensaje; no requiere cuenta de usuario)
    // ------------------------------------------------------------------
    if (pathname === "/api/comentarios" && req.method === "POST") {
      const { nombre, correo, mensaje, id_publicacion } = await leerCuerpo(req);

      if (!nombre || !correo || !mensaje) {
        return enviarJSON(res, 400, { error: "Nombre, correo y mensaje son obligatorios." });
      }

      const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
      if (!correoValido) {
        return enviarJSON(res, 400, { error: "El correo no tiene un formato válido." });
      }

      await pool.query(
        `INSERT INTO comentarios (nombre, correo, contenido, id_publicacion)
         VALUES (?, ?, ?, ?)`,
        [nombre, correo, mensaje, id_publicacion || null]
      );

      return enviarJSON(res, 201, { ok: true });
    }

    // ------------------------------------------------------------------
    // POST /api/uploads -> guarda una imagen local (base64) enviada desde
    //   el panel de administración y devuelve su URL pública (/uploads/...)
    // ------------------------------------------------------------------
    if (pathname === "/api/uploads" && req.method === "POST") {
      const { nombreArchivo, datosBase64 } = await leerCuerpo(req);

      if (!nombreArchivo || !datosBase64) {
        return enviarJSON(res, 400, { error: "Falta el archivo a subir." });
      }

      const ext = path.extname(nombreArchivo).toLowerCase();
      if (!EXTENSIONES_IMAGEN_PERMITIDAS.has(ext)) {
        return enviarJSON(res, 400, {
          error: "Formato de imagen no permitido. Usa JPG, PNG, GIF o WEBP.",
        });
      }

      // Quita el prefijo "data:image/xxx;base64," si viene incluido
      const base64Limpio = datosBase64.replace(/^data:.*;base64,/, "");
      const buffer = Buffer.from(base64Limpio, "base64");

      // Límite razonable de tamaño (5 MB) para no llenar el disco
      if (buffer.length > 5 * 1024 * 1024) {
        return enviarJSON(res, 400, { error: "La imagen supera el límite de 5 MB." });
      }

      const nombreFinal = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, nombreFinal), buffer);

      return enviarJSON(res, 201, { url: `/uploads/${nombreFinal}` });
    }

    // ------------------------------------------------------------------
    // GET /uploads/:archivo -> sirve las imágenes locales subidas
    // ------------------------------------------------------------------
    if (pathname.startsWith("/uploads/") && req.method === "GET") {
      const nombreArchivo = path.basename(pathname); // evita path traversal
      const rutaArchivo = path.join(UPLOADS_DIR, nombreArchivo);

      if (!rutaArchivo.startsWith(UPLOADS_DIR) || !fs.existsSync(rutaArchivo)) {
        res.writeHead(404, { "Access-Control-Allow-Origin": serverConfig.corsOrigin });
        return res.end("No encontrado");
      }

      const ext = path.extname(rutaArchivo).toLowerCase();
      res.writeHead(200, {
        "Content-Type": TIPOS_MIME_POR_EXT[ext] || "application/octet-stream",
        "Access-Control-Allow-Origin": serverConfig.corsOrigin,
        "Cache-Control": "public, max-age=31536000",
      });
      return fs.createReadStream(rutaArchivo).pipe(res);
    }

    // ------------------------------------------------------------------
    // POST /api/contacto -> guarda un mensaje del formulario de contacto
    // ------------------------------------------------------------------
    if (pathname === "/api/contacto" && req.method === "POST") {
      const { nombre, correo, asunto, mensaje } = await leerCuerpo(req);

      if (!nombre || !correo || !mensaje) {
        return enviarJSON(res, 400, { error: "Nombre, correo y mensaje son obligatorios." });
      }

      await pool.query(
        `INSERT INTO mensajes_contacto (nombre, correo, asunto, mensaje)
         VALUES (?, ?, ?, ?)`,
        [nombre, correo, asunto || null, mensaje]
      );

      return enviarJSON(res, 201, { ok: true });
    }

    // ------------------------------------------------------------------
    // GET /api/config -> devuelve la configuración global del sitio
    // ------------------------------------------------------------------
    if (pathname === "/api/config" && req.method === "GET") {
      const [filas] = await pool.query(
        `SELECT datos FROM configuracion_sitio WHERE id = 1`
      );
      if (filas.length === 0) {
        return enviarJSON(res, 200, null); // el frontend usará sus valores por defecto
      }
      return enviarJSON(res, 200, JSON.parse(filas[0].datos));
    }

    // ------------------------------------------------------------------
    // POST /api/config -> guarda (upsert) la configuración global del sitio
    // ------------------------------------------------------------------
    if (pathname === "/api/config" && req.method === "POST") {
      const config = await leerCuerpo(req);
      const datos = JSON.stringify(config);

      await pool.query(
        `INSERT INTO configuracion_sitio (id, datos)
         VALUES (1, ?)
         ON DUPLICATE KEY UPDATE datos = VALUES(datos)`,
        [datos]
      );

      return enviarJSON(res, 200, { ok: true });
    }

    // ------------------------------------------------------------------
    // CRUD genérico del panel de administración:
    //   GET    /api/admin/{entidad}       -> listar
    //   POST   /api/admin/{entidad}       -> crear
    //   PUT    /api/admin/{entidad}/{id}  -> actualizar
    //   DELETE /api/admin/{entidad}/{id}  -> eliminar
    // ------------------------------------------------------------------
    const matchAdmin = pathname.match(/^\/api\/admin\/([a-zA-Z_]+)(?:\/(\d+))?$/);
    if (matchAdmin) {
      const [, entidad, id] = matchAdmin;

      if (!ENTIDADES[entidad]) {
        return enviarJSON(res, 404, { error: `Entidad "${entidad}" no reconocida.` });
      }

      if (req.method === "GET" && !id) {
        return await manejarListaEntidad(res, entidad);
      }
      if (req.method === "POST" && !id) {
        const body = await leerCuerpo(req);
        return await manejarCrearEntidad(res, entidad, body);
      }
      if (req.method === "PUT" && id) {
        const body = await leerCuerpo(req);
        return await manejarActualizarEntidad(res, entidad, id, body);
      }
      if (req.method === "DELETE" && id) {
        return await manejarEliminarEntidad(res, entidad, id);
      }
    }

    // Ruta no encontrada
    return enviarJSON(res, 404, { error: "Ruta no encontrada." });
  } catch (err) {
    console.error("Error en el servidor:", err);
    return enviarJSON(res, 500, { error: "Error interno del servidor." });
  }
});

verificarConexion();

server.listen(serverConfig.port, () => {
  console.log(`🚀 API escuchando en http://localhost:${serverConfig.port}`);
});