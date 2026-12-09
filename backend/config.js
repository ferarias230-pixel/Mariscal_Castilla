// backend/config.js
// Configuración de conexión a la base de datos MariaDB/MySQL.
// Ajusta estos valores según tu entorno local (XAMPP/Laragon/WAMP, etc.)

export const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "mariscal",
};


export const serverConfig = {
  port: process.env.PORT || 4000,
  // Origen permitido para CORS (URL donde corre el frontend con Vite)
  corsOrigin: process.env.CORS_ORIGIN || "https://mariscal-castilla.ferarias230.workers.dev",
  // Clave maestra requerida para poder crear una cuenta de administrador.
  // Cámbiala por algo propio antes de usar esto en producción.
  adminSetupKey: process.env.ADMIN_SETUP_KEY || "MC2026-ADMIN",
};
