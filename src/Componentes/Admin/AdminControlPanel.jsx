import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { adminAPI, uploadsAPI, urlImagenCompleta } from "../../api";
import EditarUsuario from "../Editarusuario/EditarUsuario";
import Swal from "sweetalert2";

const DB_NAME = "mariscal";

/* ============================================================================
 * Decodifica el payload de un JWT (sin verificar firma, solo lectura en cliente)
 * ==========================================================================*/
function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/* ============================================================================
 * Badge de estado — colorea cualquier valor tipo "activo/inactivo",
 * "publicado/borrador/archivado", etc. Cae de vuelta a texto plano si no
 * reconoce el valor.
 * ==========================================================================*/
const STATUS_STYLES = {
  activo: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  publicado: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  inactivo: "bg-gray-100 text-gray-500 ring-gray-200",
  archivado: "bg-gray-100 text-gray-500 ring-gray-200",
  borrador: "bg-amber-50 text-amber-600 ring-amber-100",
};

function StatusBadge({ value }) {
  const key = String(value).toLowerCase();
  const style = STATUS_STYLES[key];
  if (!style) return <span className="text-gray-600">{value}</span>;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ring-1 ${style}`}>
      {value}
    </span>
  );
}

/* ============================================================================
 * Modal genérico de error/alerta — reemplaza los alert() nativos del navegador
 * ==========================================================================*/
function ErrorModal({ title = "Ocurrió un error", message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl shadow-red-900/10 space-y-4 animate-[fadeIn_.15s_ease-out]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-primary text-lg shrink-0">
            !
          </div>
          <h3 className="text-sm font-extrabold text-gray-900">{title}</h3>
        </div>
        <p className="text-[13px] text-gray-500 leading-relaxed">{message}</p>
        <div className="flex justify-end pt-1">
          <button
            onClick={onClose}
            className="bg-primary hover:bg-primary text-white font-bold text-[11px] uppercase tracking-wide px-5 py-2.5 rounded-xl transition-all border-none cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Modal de perfil — editable. Se abre al presionar el avatar del usuario.
 * Permite cambiar nombre, apellido, correo y (opcionalmente) la contraseña.
 * ==========================================================================*/
function ProfileModal({ user, rol, onClose, onSave }) {
  const [tab, setTab] = useState("perfil"); // "perfil" | "seguridad"
  const [form, setForm] = useState({
    nombre: user?.nombre || "",
    apellido: user?.apellido || "",
    correo: user?.correo || "",
  });
  const [pwd, setPwd] = useState({ nueva: "", confirmar: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!user) return null;

  const inicial = (form.nombre || form.correo || "?").charAt(0).toUpperCase();
  const nombreCompleto = form.nombre ? `${form.nombre} ${form.apellido || ""}`.trim() : form.correo || "Usuario";

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (tab === "seguridad") {
      if (!pwd.nueva) {
        setError("Escribe la nueva contraseña.");
        return;
      }
      if (pwd.nueva.length < 6) {
        setError("La contraseña debe tener al menos 6 caracteres.");
        return;
      }
      if (pwd.nueva !== pwd.confirmar) {
        setError("Las contraseñas no coinciden.");
        return;
      }
    }

    setSaving(true);
    try {
      const payload = tab === "perfil" ? { ...form } : { ...form, contrasena: pwd.nueva };
      await onSave(payload);
      setSuccess(tab === "perfil" ? "Perfil actualizado correctamente." : "Contraseña actualizada correctamente.");
      setPwd({ nueva: "", confirmar: "" });
      setTimeout(() => setSuccess(""), 2500);
    } catch (err) {
      console.error("Error al actualizar el perfil:", err);
      setError("No se pudo guardar los cambios. Verifica los datos e intenta nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl shadow-red-900/15 overflow-hidden">
        {/* Cabecera */}
        <div className="bg-gradient-to-br from-primary to-primary px-6 pt-7 pb-12 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center border-none cursor-pointer transition-all"
            aria-label="Cerrar"
          >
            ✕
          </button>
          <span className="text-[10px] font-black text-red-100 uppercase tracking-widest">Mi cuenta</span>
          <h2 className="text-white text-lg font-black mt-1">{nombreCompleto}</h2>
        </div>

        {/* Avatar flotante */}
        <div className="flex justify-center -mt-10">
          <div className="w-20 h-20 rounded-full bg-white p-1 shadow-lg">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-primary flex items-center justify-center text-white text-2xl font-black">
              {inicial}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 mt-4">
          {[
            { key: "perfil", label: "Datos personales" },
            { key: "seguridad", label: "Contraseña" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key);
                setError("");
                setSuccess("");
              }}
              className={`flex-1 text-[11px] font-bold uppercase tracking-wide py-2.5 rounded-xl border-none cursor-pointer transition-all ${
                tab === t.key ? "bg-primary text-white shadow-sm" : "bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="px-6 pt-5 pb-6 space-y-3.5">
          {tab === "perfil" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Nombre</label>
                  <input
                    type="text"
                    required
                    value={form.nombre}
                    onChange={(e) => handleChange("nombre", e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Apellido</label>
                  <input
                    type="text"
                    value={form.apellido}
                    onChange={(e) => handleChange("apellido", e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Correo</label>
                <input
                  type="email"
                  required
                  value={form.correo}
                  onChange={(e) => handleChange("correo", e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Rol</span>
                <span className="text-xs font-semibold text-gray-700">{rol}</span>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Nueva contraseña</label>
                <input
                  type="password"
                  value={pwd.nueva}
                  onChange={(e) => setPwd((p) => ({ ...p, nueva: e.target.value }))}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Confirmar contraseña</label>
                <input
                  type="password"
                  value={pwd.confirmar}
                  onChange={(e) => setPwd((p) => ({ ...p, confirmar: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>
            </>
          )}

          {error && <p className="text-[11px] font-semibold text-primary bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}
          {success && (
            <p className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{success}</p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-primary hover:bg-primary text-white font-bold text-xs uppercase tracking-wide px-4 py-3 rounded-xl transition-all border-none cursor-pointer disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold text-xs uppercase tracking-wide px-5 py-3 rounded-xl transition-all border-none cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Definición declarativa de cada tabla que se administra desde el panel.
// No se incluye `administradores` a propósito.
// ----------------------------------------------------------------------------
const ENTITIES = {
  roles: {
    label: "Roles",
    icon: "🔑",
    idKey: "id",
    columns: ["id", "nombre_rol", "descripcion"],
    fields: [
      { name: "nombre_rol", label: "Nombre del rol", type: "text", required: true },
      { name: "descripcion", label: "Descripción", type: "text" },
    ],
  },
  categorias: {
    label: "Categorías",
    icon: "🏷️",
    idKey: "id",
    columns: ["id", "nombre", "descripcion"],
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true },
      { name: "descripcion", label: "Descripción", type: "text" },
    ],
  },
  docentes: {
    label: "Docentes",
    icon: "🍎",
    idKey: "id",
    columns: ["id", "nombre", "apellido", "celular", "cargo", "estado"],
    statusColumns: ["estado"],
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true },
      { name: "apellido", label: "Apellido", type: "text", required: true },
      { name: "celular", label: "Celular", type: "text", required: true },
      { name: "cargo", label: "Cargo / Área", type: "text" },
      {
        name: "foto_url",
        label: "Fotografía",
        type: "image",
        help: "Sube una imagen local (JPG, PNG, GIF o WEBP) o pega una URL http(s) que apunte a una imagen. No se acepta texto plano.",
      },
      { name: "estado", label: "Estado", type: "select", options: ["activo", "inactivo"] },
    ],
  },
  usuarios: {
    label: "Usuarios",
    icon: "👤",
    idKey: "id",
    columns: ["id", "nombre", "apellido", "correo", "id_rol", "estado"],
    statusColumns: ["estado"],
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true },
      { name: "apellido", label: "Apellido", type: "text", required: true },
      { name: "correo", label: "Correo", type: "email", required: true },
      {
        name: "contrasena",
        label: "Contraseña (solo al crear)",
        type: "password",
        onlyOnCreate: true,
        required: true,
        help: "Se envía en texto plano al backend, que debe hashearla antes de guardarla.",
      },
      { name: "id_rol", label: "Rol", type: "select", refEntity: "roles", refLabelKey: "nombre_rol", required: true },
      { name: "estado", label: "Estado", type: "select", options: ["activo", "inactivo"] },
    ],
  },
  publicaciones: {
    label: "Publicaciones",
    icon: "📰",
    idKey: "id",
    columns: ["id", "titulo", "id_usuario", "estado", "fecha_publicacion"],
    statusColumns: ["estado"],
    fields: [
      { name: "titulo", label: "Título", type: "text", required: true },
      { name: "contenido", label: "Contenido", type: "textarea", required: true },
      {
        name: "imagen_url",
        label: "Imagen",
        type: "image",
        help: "Sube una imagen local (JPG, PNG, GIF o WEBP) o pega una URL http(s) que apunte a una imagen. No se acepta texto plano.",
      },
      { name: "id_usuario", label: "Autor", type: "select", refEntity: "usuarios", refLabelKey: "correo", required: true },
      { name: "estado", label: "Estado", type: "select", options: ["borrador", "publicado", "archivado"] },
      { name: "fecha_publicacion", label: "Fecha de publicación", type: "datetime-local" },
    ],
  },
  blog_entradas: {
    label: "Entradas de Blog",
    icon: "📝",
    idKey: "id",
    columns: ["id", "titulo", "id_usuario", "estado", "fecha_publicacion"],
    statusColumns: ["estado"],
    fields: [
      { name: "titulo", label: "Título", type: "text", required: true },
      { name: "contenido", label: "Contenido", type: "textarea", required: true },
      { name: "id_usuario", label: "Autor", type: "select", refEntity: "usuarios", refLabelKey: "correo", required: true },
      { name: "estado", label: "Estado", type: "select", options: ["borrador", "publicado"] },
      { name: "fecha_publicacion", label: "Fecha de publicación", type: "datetime-local" },
    ],
  },
  comentarios: {
    label: "Comentarios",
    icon: "💬",
    idKey: "id",
    // Los comentarios los crea el público desde el cuadro simplificado
    // (nombre, correo y mensaje) al final de "Últimas Publicaciones".
    // El admin solo modera: edita o elimina, no crea registros nuevos.
    readOnlyCreate: true,
    columns: ["id", "nombre", "correo", "id_publicacion", "contenido", "fecha"],
    fields: [
      { name: "nombre", label: "Nombre", type: "text", disabled: true },
      { name: "correo", label: "Correo", type: "email", disabled: true },
      { name: "id_publicacion", label: "Publicación (opcional)", type: "select", refEntity: "publicaciones", refLabelKey: "titulo" },
      { name: "contenido", label: "Mensaje", type: "textarea", required: true },
    ],
  },
  mensajes_contacto: {
    label: "Mensajes de Contacto",
    icon: "✉️",
    idKey: "id",
    columns: ["id", "nombre", "correo", "asunto", "atendido", "fecha_envio"],
    readOnlyCreate: true, // estos mensajes los crea el formulario público, no el admin
    fields: [
      { name: "nombre", label: "Nombre", type: "text", disabled: true },
      { name: "correo", label: "Correo", type: "email", disabled: true },
      { name: "asunto", label: "Asunto", type: "text", disabled: true },
      { name: "mensaje", label: "Mensaje", type: "textarea", disabled: true },
      { name: "atendido", label: "Atendido", type: "checkbox" },
    ],
  },
};

const ENTITY_ORDER = [
  "usuarios",
  "roles",
  "publicaciones",
  "categorias",
  "docentes",
  "blog_entradas",
  "comentarios",
  "mensajes_contacto",
];

// ----------------------------------------------------------------------------
// Tabla + formulario genérico reutilizable para cualquier entidad definida arriba
// ----------------------------------------------------------------------------
function EntityManager({ entityKey, refData, onDataChanged }) {
  const def = ENTITIES[entityKey];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, {...} = editar
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(""); // mensaje del modal de error de acciones
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [errorImagen, setErrorImagen] = useState("");
  const loadRequestId = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    setRows([]);
    setLoading(true);
    setError("");
    try {
      const data = await adminAPI.list(entityKey);
      const lista = Array.isArray(data) ? data : [];
      if (requestId !== loadRequestId.current) return;
      // Orden ascendente por el ID real; la numeración consecutiva es solo visual.
      const ordenada = [...lista].sort((a, b) => {
        const av = a[def.idKey];
        const bv = b[def.idKey];
        if (av === bv) return 0;
        const numeroA = Number(av);
        const numeroB = Number(bv);
        if (Number.isFinite(numeroA) && Number.isFinite(numeroB)) {
          return numeroA - numeroB;
        }
        return String(av).localeCompare(String(bv), "es", { numeric: true, sensitivity: "base" });
      });
      setRows(ordenada);
    } catch (err) {
      if (requestId !== loadRequestId.current) return;
      console.error(`Error al cargar ${entityKey}:`, err);
      setError(`No se pudo cargar "${def.label}" desde la base de datos.`);
    } finally {
      if (requestId === loadRequestId.current) setLoading(false);
    }
  }, [entityKey, def.label, def.idKey]);

  useEffect(() => {
    load();
    return () => {
      loadRequestId.current += 1;
    };
  }, [load]);

  const openCreate = () => {
    const blank = {};
    def.fields.forEach((f) => {
      blank[f.name] = f.type === "checkbox" ? false : "";
    });
    setEditing(blank);
  };

  const openEdit = (row) => setEditing({ ...row });
  const closeForm = () => setEditing(null);

  const handleFieldChange = (name, value) => {
    setEditing((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = editing[def.idKey] === undefined;
      if (isNew) {
        await adminAPI.create(entityKey, editing);
      } else {
        await adminAPI.update(entityKey, editing[def.idKey], editing);
      }
      setEditing(null);
      await load();
      onDataChanged && onDataChanged();
    } catch (err) {
      console.error(`Error al guardar en ${entityKey}:`, err);
      setModalError(`Hubo un error al guardar en "${def.label}". Verifica los datos e intenta nuevamente.`);
    } finally {
      setSaving(false);
    }
  };

const handleDelete = async (row) => {
  const result = await Swal.fire({
    title: "¿Eliminar registro?",
    text: `¿Deseas eliminar este registro de "${def.label}"?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    reverseButtons: true,
    focusCancel: true,
  });

  if (!result.isConfirmed) return;

  try {
    await adminAPI.remove(entityKey, row[def.idKey]);

    await Swal.fire({
      title: "¡Eliminado!",
      text: "El registro fue eliminado correctamente.",
      icon: "success",
      confirmButtonColor: "#dc2626",
      timer: 1800,
      showConfirmButton: false,
    });

    await load();
    onDataChanged && onDataChanged();

  } catch (err) {
    console.error(`Error al eliminar en ${entityKey}:`, err);

    Swal.fire({
      title: "Error",
      text: `No se pudo eliminar el registro de "${def.label}".`,
      icon: "error",
      confirmButtonColor: "#dc2626",
    });
  }
};

  // Valida que el texto sea una URL http(s) real apuntando a una imagen
  // (o vacío). Rechaza texto plano, igual que la validación del backend.
  const esUrlImagenValida = (valor) => {
    if (!valor) return true;
    if (valor.startsWith("/uploads/")) return true; // ya subida por nosotros
    try {
      const url = new URL(valor);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleImagenFile = async (field, file) => {
    if (!file) return;
    setErrorImagen("");
    setSubiendoImagen(true);
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
        reader.readAsDataURL(file);
      });
      const resultado = await uploadsAPI.subirImagen(file.name, base64);
      handleFieldChange(field.name, resultado.url);
    } catch (err) {
      console.error("Error al subir la imagen:", err);
      setErrorImagen("No se pudo subir la imagen. Verifica el formato (JPG, PNG, GIF, WEBP) y el tamaño (máx. 5MB).");
    } finally {
      setSubiendoImagen(false);
    }
  };

  const resolveRefLabel = (field, value) => {
    const list = refData[field.refEntity] || [];
    const match = list.find((r) => String(r[ENTITIES[field.refEntity].idKey]) === String(value));
    return match ? match[field.refLabelKey] : value;
  };

  const displayValue = (col, row) => {
    const field = def.fields.find((f) => f.name === col);
    if (field && field.type === "select" && field.refEntity) {
      return resolveRefLabel(field, row[col]);
    }
    if (field && field.type === "checkbox") {
      return row[col] ? "Sí" : "No";
    }
    if (row[col] === null || row[col] === undefined || row[col] === "") return "—";
    return String(row[col]);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl shadow-sm shadow-gray-200/40 p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-xs font-extrabold text-gray-800 uppercase tracking-wide flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-sm">{def.icon}</span>
          {def.label}
          <span className="text-[10px] font-bold text-gray-300 tracking-normal normal-case">({rows.length})</span>
        </h2>
        {!def.readOnlyCreate && (
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-primary text-white font-bold text-[11px] uppercase tracking-wide px-4 py-2.5 rounded-xl transition-all border-none cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5"
          >
            + Nuevo registro
          </button>
        )}
      </div>

      {error && <div className="text-xs text-primary bg-red-50 border border-red-100 rounded-xl p-3">{error}</div>}

      {loading ? (
        <div className="text-xs text-gray-400 font-mono uppercase tracking-widest py-8 text-center">
          Cargando {def.label.toLowerCase()}...
        </div>
      ) : error ? null : rows.length === 0 ? (
        <div className="text-xs text-gray-400 py-8 text-center">Todavía no hay registros en "{def.label}".</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-gray-400 uppercase tracking-wider text-[10px] border-b border-gray-100">
                {def.columns.map((c) => (
                  <th key={c} className="py-2.5 pr-4 font-bold">
                    {c}
                  </th>
                ))}
                <th className="py-2.5 pr-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[def.idKey]} className="border-b border-gray-50 text-gray-700 hover:bg-red-50/40 transition-colors">
                  {def.columns.map((c) => (
                    <td key={c} className="py-3 pr-4 max-w-[220px] truncate">
                      {def.statusColumns?.includes(c) ? (
                        <StatusBadge value={row[c]} />
                      ) : (
                        displayValue(c, row)
                      )}
                    </td>
                  ))}
                  <td className="py-3 pr-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => openEdit(row)}
                      className="text-gray-400 hover:text-primary font-bold text-[11px] uppercase mr-3 bg-transparent border-none cursor-pointer transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(row)}
                      className="text-red-400 hover:text-primary font-bold text-[11px] uppercase bg-transparent border-none cursor-pointer transition-colors"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl shadow-red-900/15 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-sm font-extrabold text-gray-800 uppercase tracking-wide border-b border-gray-100 pb-3">
              {editing[def.idKey] === undefined ? `Nuevo registro — ${def.label}` : `Editar — ${def.label}`}
            </h3>

            {def.fields.map((field) => {
              if (field.onlyOnCreate && editing[def.idKey] !== undefined) return null;

              if (field.type === "select" && field.refEntity) {
                const options = refData[field.refEntity] || [];
                const refDef = ENTITIES[field.refEntity];
                return (
                  <div key={field.name}>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      {field.label}
                    </label>
                    <select
                      required={field.required}
                      value={editing[field.name] ?? ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    >
                      <option value="">Selecciona...</option>
                      {options.map((opt) => (
                        <option key={opt[refDef.idKey]} value={opt[refDef.idKey]}>
                          {opt[field.refLabelKey]}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <div key={field.name}>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      {field.label}
                    </label>
                    <select
                      required={field.required}
                      value={editing[field.name] ?? ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    >
                      <option value="">Selecciona...</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "image") {
                const valorActual = editing[field.name] || "";
                const urlEsValida = esUrlImagenValida(valorActual);
                return (
                  <div key={field.name} className="space-y-2.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      {field.label}
                    </label>

                    {valorActual && (
                      <img
                        src={urlImagenCompleta(valorActual)}
                        alt="Vista previa"
                        className="w-full h-32 object-cover rounded-xl border border-gray-200"
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                    )}

                    <input
                      type="text"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={valorActual}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className={`w-full px-3 py-2.5 bg-gray-50 border rounded-xl text-xs text-gray-800 outline-none focus:bg-white transition-colors ${
                        urlEsValida ? "border-gray-200 focus:border-primary" : "border-red-400 focus:border-primary"
                      }`}
                    />
                    {!urlEsValida && (
                      <p className="text-[10px] text-primary font-semibold">
                        Debe ser una URL http(s) válida hacia una imagen (no se acepta texto plano).
                      </p>
                    )}

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">o</span>
                      <label className="text-[11px] font-bold text-primary bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg cursor-pointer transition-colors">
                        {subiendoImagen ? "Subiendo..." : "Subir imagen local"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/gif,image/webp"
                          className="hidden"
                          disabled={subiendoImagen}
                          onChange={(e) => handleImagenFile(field, e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {errorImagen && <p className="text-[10px] text-primary font-semibold">{errorImagen}</p>}
                    {field.help && <p className="text-[10px] text-gray-400">{field.help}</p>}
                  </div>
                );
              }

              if (field.type === "textarea") {
                return (
                  <div key={field.name}>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      {field.label}
                    </label>
                    <textarea
                      required={field.required}
                      disabled={field.disabled}
                      rows={4}
                      value={editing[field.name] ?? ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white resize-none disabled:opacity-50 transition-colors"
                    />
                  </div>
                );
              }

              if (field.type === "checkbox") {
                return (
                  <label key={field.name} className="flex items-center gap-2 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={!!editing[field.name]}
                      onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    {field.label}
                  </label>
                );
              }

              return (
                <div key={field.name}>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    required={field.required}
                    disabled={field.disabled}
                    value={editing[field.name] ?? ""}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white disabled:opacity-50 transition-colors"
                  />
                  {field.help && <p className="text-[10px] text-gray-400 mt-1">{field.help}</p>}
                </div>
              );
            })}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary hover:bg-primary text-white font-bold text-xs uppercase tracking-wide px-5 py-2.5 rounded-xl transition-all border-none cursor-pointer disabled:opacity-50"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold text-xs uppercase tracking-wide px-4 py-2.5 rounded-xl transition-all border-none cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal de error para crear/editar/eliminar */}
      <ErrorModal message={modalError} onClose={() => setModalError("")} />
    </div>
  );
}

// ----------------------------------------------------------------------------
// Panel principal: sidebar de navegación + configuración general + pestañas
// ----------------------------------------------------------------------------
export default function AdminControlPanel() {
  const navigate = useNavigate();
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("config");
  const [modalError, setModalError] = useState(""); // mensaje del modal de error general
  const [showProfile, setShowProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // menú móvil

  const [config, setConfig] = useState({
    info: {
      tituloInstitucion: "I.E.P. Mariscal Castilla",
      lemaLargo: "Formación Integral, Excelencia y Futuro.",
      descripcionCeba: "El despliegue académico nocturno opera bajo la modalidad de CEBA.",
      añoAcademico: "2026",
      horarioAtencion: "Lunes a Viernes — 08:00 a 16:00 hrs",
      direccionPrincipal: "Calle Arequipa cuadra 9 S/N, El Tambo.",
    },
    colors: {
      colorPrimary: "#dc2626",
      colorSecondary: "#0f172a",
      themeMode: "light",
    },
  });

  // Datos de referencia usados por los selects (roles, usuarios, publicaciones)
  const [refData, setRefData] = useState({ roles: [], usuarios: [], publicaciones: [] });

  // Usuario que está actualmente en sesión
  const [currentUser, setCurrentUser] = useState(null);

  const loadRefData = useCallback(async () => {
    try {
      const [roles, usuarios, publicaciones] = await Promise.all([
        adminAPI.list("roles"),
        adminAPI.list("usuarios"),
        adminAPI.list("publicaciones"),
      ]);
      setRefData({
        roles: Array.isArray(roles) ? roles : [],
        usuarios: Array.isArray(usuarios) ? usuarios : [],
        publicaciones: Array.isArray(publicaciones) ? publicaciones : [],
      });
    } catch (err) {
      console.error("Error al cargar datos de referencia:", err);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin-login");
      return;
    }

const loadCurrentUser = async () => {
  try {
    if (adminAPI.getCurrentUser) {
      const user = await adminAPI.getCurrentUser();
      setCurrentUser(user);
    } else {
      // admin_token no es un JWT real: es el objeto del usuario guardado como JSON
      setCurrentUser(JSON.parse(token));
    }
  } catch (err) {
    console.error("Error al obtener el usuario en sesión:", err);
    try {
      setCurrentUser(JSON.parse(token));
    } catch {
      setCurrentUser(null);
    }
  }
};

    const loadGlobalData = async () => {
      try {
        const datosGuardados = await adminAPI.getConfig();
        if (datosGuardados) setConfig(datosGuardados);
      } catch (error) {
        console.error("Error al cargar la configuración desde la base de datos:", error);
        setModalError("No se pudo cargar la configuración desde la base de datos. Intenta recargar la página.");
      } finally {
        setLoading(false);
      }
    };

    loadGlobalData();
    loadRefData();
    loadCurrentUser();
  }, [navigate, loadRefData]);

  const handleInfoChange = (e) => {
    setConfig({ ...config, info: { ...config.info, [e.target.name]: e.target.value } });
  };

  const handleColorPreset = (primary, secondary) => {
    setConfig({ ...config, colors: { ...config.colors, colorPrimary: primary, colorSecondary: secondary } });
  };

  const handleSaveChanges = async () => {
    try {
      await adminAPI.saveConfig(config);
      // Aplica los colores de inmediato en todo el sitio (sin recargar),
      // ya que src/css/global.css y tailwind.config.js leen estas variables.
      document.documentElement.style.setProperty("--color-primary", config.colors.colorPrimary);
      document.documentElement.style.setProperty("--color-secondary", config.colors.colorSecondary);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (error) {
      console.error("Error al guardar la configuración:", error);
      setModalError("Hubo un error al guardar los cambios en la base de datos. Verifica tu conexión e intenta nuevamente.");
    }
  };

  const handleExit = () => {
    localStorage.removeItem("admin_token");
    navigate("/");
  };

  // Guarda los cambios de perfil/contraseña que llegan desde el ProfileModal.
  // Usa el mismo endpoint de actualización de usuarios que ya expone adminAPI.
  const handleSaveProfile = async (payload) => {
    const userId = currentUser?.id ?? currentUser?.sub;
    if (!userId) throw new Error("No se encontró el ID del usuario en sesión.");
    await adminAPI.update("usuarios", userId, payload);
    setCurrentUser((prev) => ({ ...prev, ...payload }));
    await loadRefData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-gray-800 flex items-center justify-center font-mono text-xs uppercase tracking-widest">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse mr-3" />
        Cargando consola maestra...
      </div>
    );
  }

  const tabs = [
    { key: "config", label: "Configuración General", icon: "⚙️" },
    ...ENTITY_ORDER.map((k) => ({ key: k, label: ENTITIES[k].label, icon: ENTITIES[k].icon })),
  ];

  const nombreUsuario = currentUser?.nombre
    ? `${currentUser.nombre} ${currentUser?.apellido || ""}`.trim()
    : currentUser?.correo || "Sesión activa";
  const inicialUsuario = (currentUser?.nombre || currentUser?.correo || "?").charAt(0).toUpperCase();
  const rolUsuario = currentUser?.rol || currentUser?.nombre_rol || "Administrador";

  return (
    <div data-cy="admin-panel" className="admin-panel min-h-screen bg-slate-50 text-gray-800 font-sans flex">
      {/* ============================= SIDEBAR ============================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo / avatar — abre el perfil editable */}
        <button
          onClick={() => setShowProfile(true)}
          className="flex items-center gap-3 px-5 py-5 border-b border-gray-100 text-left bg-transparent border-none cursor-pointer hover:bg-red-50/50 transition-colors group"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-primary flex items-center justify-center font-black text-white text-base shrink-0 shadow-md shadow-red-600/25 group-hover:scale-105 transition-transform">
            {inicialUsuario}
          </div>
          <div className="leading-tight min-w-0 flex-1">
            <p className="text-xs font-bold text-gray-900 truncate">{nombreUsuario}</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-wide">{rolUsuario}</p>
          </div>
          <span className="text-gray-300 group-hover:text-red-400 transition-colors text-xs">✎</span>
        </button>

        {/* Navegación */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <p className="px-3 text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2">Panel</p>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key);
                setSidebarOpen(false);
              }}
              className={`relative w-full flex items-center gap-3 text-left text-xs font-bold px-3 py-2.5 rounded-xl transition-all border-none cursor-pointer ${
                activeTab === t.key
                  ? "bg-primary text-white shadow-md shadow-red-600/25"
                  : "bg-transparent text-gray-500 hover:bg-red-50 hover:text-primary"
              }`}
            >
              <span className="text-sm">{t.icon}</span>
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Base de datos + salir */}
        <div className="p-3 border-t border-gray-100 space-y-2">
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide truncate">BD: {DB_NAME}</span>
          </div>
          <button
            onClick={handleExit}
            className="w-full text-xs font-bold uppercase tracking-wide px-3 py-2.5 rounded-xl bg-transparent text-gray-400 hover:bg-gray-50 hover:text-primary border-none cursor-pointer transition-all text-left"
          >
            ⏻ Cerrar consola
          </button>
        </div>
      </aside>

      {/* Overlay móvil */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* ============================== MAIN =============================== */}
      <div className="flex-1 lg:ml-64 min-w-0">
        <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
          {/* Barra superior */}
          <div className="flex items-center justify-between gap-4 sticky top-0 z-20 bg-slate-50/80 backdrop-blur-sm py-2 -mx-4 md:-mx-8 px-4 md:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-9 h-9 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-500 shrink-0"
              >
                ☰
              </button>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[10px] bg-red-50 text-primary font-black tracking-widest uppercase px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Panel de Control Maestro
                </span>
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-gray-900 mt-1.5 truncate flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-sm shrink-0">
                    {tabs.find((t) => t.key === activeTab)?.icon}
                  </span>
                  {tabs.find((t) => t.key === activeTab)?.label}
                </h1>
              </div>
            </div>

            {activeTab === "config" && (
              <button
                onClick={handleSaveChanges}
                className="shrink-0 bg-primary hover:bg-primary text-white font-bold text-xs uppercase tracking-wide px-5 py-3 rounded-xl transition-all border-none cursor-pointer shadow-lg shadow-red-600/20 hover:-translate-y-0.5"
              >
                Guardar cambios
              </button>
            )}
          </div>

          {savedSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl text-xs font-bold text-center uppercase tracking-wide">
              ✓ Los datos y colores se guardaron en la base de datos "{DB_NAME}" para toda la plataforma.
            </div>
          )}

          {activeTab === "config" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl shadow-sm shadow-gray-200/40 p-6 space-y-5">
                <h2 className="text-xs font-extrabold text-gray-800 border-b border-gray-100 pb-3 uppercase tracking-wide flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-sm">✍️</span>
                  Modificación de Textos Primarios
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Nombre Oficial Institucional
                    </label>
                    <input
                      type="text"
                      name="tituloInstitucion"
                      value={config.info.tituloInstitucion}
                      onChange={handleInfoChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Año Lectivo Escolar</label>
                    <input
                      type="text"
                      name="añoAcademico"
                      value={config.info.añoAcademico}
                      onChange={handleInfoChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Horario de Atención</label>
                    <input
                      type="text"
                      name="horarioAtencion"
                      value={config.info.horarioAtencion}
                      onChange={handleInfoChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Eslogan Principal (Landing Page/Hero)
                    </label>
                    <input
                      type="text"
                      name="lemaLargo"
                      value={config.info.lemaLargo}
                      onChange={handleInfoChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Descripción General Módulo CEBA
                    </label>
                    <textarea
                      name="descripcionCeba"
                      rows={3}
                      value={config.info.descripcionCeba}
                      onChange={handleInfoChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-primary focus:bg-white resize-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-3xl shadow-sm shadow-gray-200/40 p-6 space-y-6">
                <div>
                  <h2 className="text-xs font-extrabold text-gray-800 border-b border-gray-100 pb-3 uppercase tracking-wide flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-sm">🎨</span>
                    Identidad Cromática
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-2">Define los códigos hexadecimales maestros para el aplicativo.</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <span className="text-xs font-semibold text-gray-600">Color Primario</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-gray-400 uppercase">{config.colors.colorPrimary}</span>
                      <input
                        type="color"
                        value={config.colors.colorPrimary}
                        onChange={(e) => setConfig({ ...config, colors: { ...config.colors, colorPrimary: e.target.value } })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <span className="text-xs font-semibold text-gray-600">Color Secundario / Fondo</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-gray-400 uppercase">{config.colors.colorSecondary}</span>
                      <input
                        type="color"
                        value={config.colors.colorSecondary}
                        onChange={(e) => setConfig({ ...config, colors: { ...config.colors, colorSecondary: e.target.value } })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Combinaciones Rápidas</label>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => handleColorPreset("#dc2626", "#ffffff")}
                      className="bg-gray-50 hover:bg-red-50 p-3 rounded-xl border border-gray-100 text-left text-xs flex items-center justify-between cursor-pointer text-gray-700 transition-colors"
                    >
                      <span>Castilla Tradicional</span>
                      <div className="flex gap-1">
                        <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: "#dc2626" }} />
                        <div className="w-3.5 h-3.5 rounded-full bg-white border border-gray-200" />
                      </div>
                    </button>

                    <button
                      onClick={() => handleColorPreset("#b91c1c", "#f8fafc")}
                      className="bg-gray-50 hover:bg-red-50 p-3 rounded-xl border border-gray-100 text-left text-xs flex items-center justify-between cursor-pointer text-gray-700 transition-colors"
                    >
                      <span>Rojo Intenso</span>
                      <div className="flex gap-1">
                        <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: "#b91c1c" }} />
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-50 border border-gray-200" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab !== "config" && <EntityManager entityKey={activeTab} refData={refData} onDataChanged={loadRefData} />}
        </div>
      </div>

      {/*{/* Modal de perfil editable (al hacer clic en el logo/avatar) */}
{showProfile && (
  <EditarUsuario user={currentUser} rol={rolUsuario} onClose={() => setShowProfile(false)} onSave={handleSaveProfile} />
)}

      {/* Modal de error para la configuración general */}
      <ErrorModal message={modalError} onClose={() => setModalError("")} />
    </div>
  );
}