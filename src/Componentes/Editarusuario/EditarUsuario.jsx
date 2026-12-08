import { useState, useRef } from "react";

// Modal para editar los datos del usuario logueado.
// Firma compatible con la llamada que ya tienes en AdminControlPanel.jsx:
//   <ProfileModal user={currentUser} rol={rolUsuario} onClose={...} onSave={handleSaveProfile} />
//
// Para usarlo, importa este componente y usa el mismo tag (renombrado) o
// haz el import con alias, por ejemplo:
//   import EditarUsuario as ProfileModal from "../EditarUsuario/EditarUsuario";
// (o simplemente cambia <ProfileModal ... /> por <EditarUsuario ... /> en AdminControlPanel.jsx)

export default function EditarUsuario({ user, rol, onClose, onSave }) {
  const [nombre, setNombre] = useState(user?.nombre || "");
  const [email, setEmail] = useState(user?.email || "");
  const [fotoPreview, setFotoPreview] = useState(user?.foto || null);
  const [fotoBase64, setFotoBase64] = useState(null);

  const [cambiarPassword, setCambiarPassword] = useState(false);
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmar, setPasswordConfirmar] = useState("");

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const fileInputRef = useRef(null);

  function handleFotoSeleccionada(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("La imagen no debe superar los 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFotoPreview(reader.result);
      setFotoBase64(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!nombre.trim() || !email.trim()) {
      setError("Nombre y email son obligatorios.");
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      email: email.trim(),
    };
    if (fotoBase64) payload.foto = fotoBase64;

    if (cambiarPassword) {
      if (!passwordActual || !passwordNueva || !passwordConfirmar) {
        setError("Completa los tres campos de contraseña.");
        return;
      }
      if (passwordNueva.length < 6) {
        setError("La nueva contraseña debe tener al menos 6 caracteres.");
        return;
      }
      if (passwordNueva !== passwordConfirmar) {
        setError("Las contraseñas nuevas no coinciden.");
        return;
      }
      payload.passwordActual = passwordActual;
      payload.passwordNueva = passwordNueva;
    }

    try {
      setGuardando(true);
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Ocurrió un error al guardar.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">Editar usuario</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
            aria-label="Cerrar"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4">
          {error && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-primary text-sm px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
              {fotoPreview ? (
                <img src={fotoPreview} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                <span className="text-slate-400 text-xs">Sin foto</span>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm px-3 py-1.5 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50"
              >
                Cambiar foto
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFotoSeleccionada}
                className="hidden"
              />
            </div>
          </div>

          <div className="grid gap-4 mb-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-600">Nombre</span>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-600">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            {rol && (
              <label className="block">
                <span className="text-sm font-medium text-slate-600">Rol</span>
                <input
                  type="text"
                  value={rol}
                  disabled
                  className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                />
              </label>
            )}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={cambiarPassword}
                onChange={(e) => setCambiarPassword(e.target.checked)}
              />
              Cambiar contraseña
            </label>

            {cambiarPassword && (
              <div className="grid gap-3 mt-3">
                <input
                  type="password"
                  placeholder="Contraseña actual"
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="password"
                  placeholder="Nueva contraseña"
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="password"
                  placeholder="Confirmar nueva contraseña"
                  value={passwordConfirmar}
                  onChange={(e) => setPasswordConfirmar(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}