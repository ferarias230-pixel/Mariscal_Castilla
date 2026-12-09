// src/api.js
// Punto único de conexión entre el frontend (React) y el backend (Node + MySQL).
// Si despliegas el backend en otro dominio/puerto, solo cambia API_URL.

export const API_URL = "https://mariscal-castilla.onrender.com/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Ocurrió un error en la solicitud.");
  }

  return data;
}

export const authAPI = {
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
};

export const adminAPI = {
  register: (payload) =>
    request("/admin/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/admin/login", { method: "POST", body: JSON.stringify(payload) }),
  getConfig: () => request("/config"),
  saveConfig: (payload) =>
    request("/config", { method: "POST", body: JSON.stringify(payload) }),

  // ------------------------------------------------------------------
  // CRUD genérico para las entidades administrables del panel
  // (roles, categorias, docentes, usuarios, publicaciones,
  //  blog_entradas, comentarios, mensajes_contacto)
  // ------------------------------------------------------------------
  list: (entidad) => request(`/admin/${entidad}`),
  create: (entidad, data) =>
    request(`/admin/${entidad}`, { method: "POST", body: JSON.stringify(data) }),
  update: (entidad, id, data) =>
    request(`/admin/${entidad}/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (entidad, id) =>
    request(`/admin/${entidad}/${id}`, { method: "DELETE" }),
};

export const publicacionesAPI = {
  list: () => request("/publicaciones"),
};

export const docentesAPI = {
  list: () => request("/docentes"),
};

export const contactoAPI = {
  send: (payload) =>
    request("/contacto", { method: "POST", body: JSON.stringify(payload) }),
};

// Cuadro de comentarios público y simplificado (nombre, correo, mensaje)
// que aparece al final de "Últimas Publicaciones".
export const comentariosAPI = {
  list: () => request("/comentarios"),
  create: (payload) =>
    request("/comentarios", { method: "POST", body: JSON.stringify(payload) }),
};

// Subida de imágenes locales para el módulo de publicaciones
// (alternativa a pegar una URL externa).
export const uploadsAPI = {
  subirImagen: (nombreArchivo, datosBase64) =>
    request("/uploads", {
      method: "POST",
      body: JSON.stringify({ nombreArchivo, datosBase64 }),
    }),
};

// Convierte la URL relativa (/uploads/...) que devuelve el backend
// en una URL absoluta usable directamente en un <img src>.
export const urlImagenCompleta = (ruta) => {
  if (!ruta) return ruta;
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) return ruta;
  return `${API_URL.replace(/\/api$/, "")}${ruta}`;
};