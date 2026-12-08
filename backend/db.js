// backend/db.js
import mysql from "mysql2/promise";
import { dbConfig } from "./config.js";

export const pool = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Prueba rápida de conexión al iniciar el servidor
export async function verificarConexion() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log(`✅ Conectado a la base de datos "${dbConfig.database}" en ${dbConfig.host}:${dbConfig.port}`);
  } catch (err) {
    console.error("❌ No se pudo conectar a la base de datos:", err.message);
    console.error("   Revisa backend/config.js (host, usuario, contraseña, nombre de la BD).");
  }
}
