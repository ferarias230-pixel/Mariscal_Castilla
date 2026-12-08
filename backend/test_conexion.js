// backend/test_conexion.js
// Verifica que la base de datos y la API estén correctamente vinculadas.
//
// Uso:
//   1) Prueba SOLO la base de datos (no requiere tener el server corriendo):
//        node backend/test_conexion.js
//
//   2) Prueba también la API (requiere tener "node backend/server.js" corriendo
//      en otra terminal):
//        node backend/test_conexion.js --api

import { pool } from "./db.js";
import { dbConfig, serverConfig } from "./config.js";

const probarAPI = process.argv.includes("--api");

function ok(msg) {
  console.log(`✅ ${msg}`);
}
function fail(msg) {
  console.log(`❌ ${msg}`);
}
function info(msg) {
  console.log(`ℹ️  ${msg}`);
}

async function probarBaseDeDatos() {
  console.log("\n=== 1) Probando conexión directa a la base de datos ===");
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    ok(`Conexión establecida con "${dbConfig.database}" en ${dbConfig.host}:${dbConfig.port}`);
    conn.release();
  } catch (err) {
    fail(`No se pudo conectar a la base de datos: ${err.message}`);
    fail("Revisa backend/config.js (host, usuario, password, nombre de la BD) y que MySQL/MariaDB esté encendido.");
    return false;
  }

  // Verifica que existan las tablas clave
  const tablasEsperadas = ["usuarios", "roles", "publicaciones", "mensajes_contacto", "configuracion_sitio"];
  for (const tabla of tablasEsperadas) {
    try {
      const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM \`${tabla}\``);
      ok(`Tabla "${tabla}" existe (${rows[0].total} registros)`);
    } catch (err) {
      fail(`Tabla "${tabla}" no encontrada o con error: ${err.message}`);
    }
  }

  return true;
}

async function probarEndpoint(nombre, url, options) {
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      ok(`${nombre} -> HTTP ${res.status}`);
    } else {
      info(`${nombre} -> HTTP ${res.status} (${data.error || "respuesta con error, puede ser normal si las credenciales de prueba no existen"})`);
    }
  } catch (err) {
    fail(`${nombre} -> No se pudo contactar la API: ${err.message}`);
    fail(`¿Está corriendo "node backend/server.js"?`);
  }
}

async function probarAPIRoutes() {
  console.log("\n=== 2) Probando la API (backend/server.js) ===");
  const base = `http://localhost:${serverConfig.port}/api`;

  await probarEndpoint("GET /publicaciones", `${base}/publicaciones`);

  await probarEndpoint("POST /auth/login (usuario demo)", `${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo: "demo@castilla.edu.pe", contrasena: "demo123" }),
  });

  await probarEndpoint("POST /admin/login (admin de prueba)", `${base}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo: "admin@castilla.edu.pe", pin: "998877" }),
  });

  await probarEndpoint("GET /config", `${base}/config`);
}

async function main() {
  const dbOk = await probarBaseDeDatos();

  if (probarAPI) {
    await probarAPIRoutes();
  } else {
    console.log("\nℹ️  Para probar también la API, ejecuta primero \"node backend/server.js\" en otra terminal");
    console.log("   y luego corre: node backend/test_conexion.js --api");
  }

  console.log("\n=== Resultado ===");
  if (dbOk) {
    console.log("La base de datos está correctamente vinculada. 🎉");
  } else {
    console.log("Revisa los errores marcados con ❌ arriba antes de continuar.");
  }

  process.exit(0);
}

main();
