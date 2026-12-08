import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../../assets/marilcal.png";
import { adminAPI } from "../../api";

const AdminLogin = () => {
  const navigate = useNavigate();

  // Estado para alternar entre 'login' y 'register'
  const [isRegistering, setIsRegistering] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Estado unificado para el formulario
  // (apellido y claveMaestra son obligatorios en el backend para poder registrar un admin)
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    pin: "",
    confirmPin: "",
    claveMaestra: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errorMessage && loginAttempts < 3) setErrorMessage("");
  };

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const resetForm = () => {
    setFormData({ nombre: "", apellido: "", email: "", pin: "", confirmPin: "", claveMaestra: "" });
    setErrorMessage("");
    setSuccessMessage("");
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    resetForm();
  };

  // Manejador del Inicio de Sesión
  const handleLogin = async () => {
    if (loginAttempts >= 3) return;

    try {
      setCargando(true);
      const { usuario } = await adminAPI.login({
        correo: formData.email,
        pin: formData.pin,
      });

      setLoginAttempts(0);
      localStorage.setItem("admin_token", JSON.stringify(usuario));
      navigate("/admin-control-panel");
    } catch (err) {
      const nuevosIntentos = loginAttempts + 1;
      setLoginAttempts(nuevosIntentos);

      if (nuevosIntentos >= 3) {
        setErrorMessage("Has superado el límite de 3 intentos. Acceso bloqueado.");
      } else {
        setErrorMessage(err.message || `Credenciales inválidas (Intento ${nuevosIntentos} de 3)`);
      }
    } finally {
      setCargando(false);
    }
  };

  // Manejador del Registro -> POST /api/admin/register -> tabla `usuarios` (id_rol = 1)
  const handleRegister = async () => {
    if (!formData.nombre || !formData.apellido || !formData.email || !formData.pin || !formData.claveMaestra) {
      setErrorMessage("Todos los campos son obligatorios.");
      return;
    }

    if (formData.pin !== formData.confirmPin) {
      setErrorMessage("Los PINs ingresados no coinciden.");
      return;
    }

    try {
      setCargando(true);
      await adminAPI.register({
        nombre: formData.nombre,
        apellido: formData.apellido,
        correo: formData.email,
        pin: formData.pin,
        claveMaestra: formData.claveMaestra,
      });

      setSuccessMessage("¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.");
      setIsRegistering(false);
      resetForm();
    } catch (err) {
      setErrorMessage(err.message || "Error al registrar el usuario.");
    } finally {
      setCargando(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (isRegistering) {
      handleRegister();
    } else {
      handleLogin();
    }
  };

  return (
    <div className="auth-page auth-page--admin min-h-screen w-full flex items-center justify-center font-sans p-6 relative overflow-hidden">
      {/* Círculos de luz ambiental de fondo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-800 rounded-full blur-[80px] pointer-events-none" />

      <div className="admin-auth-card w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 md:p-10 relative z-10">
        {/* Logo y encabezado */}
        <div className="mb-6 text-left">
          <div className="flex items-center gap-3 mb-6">
            <img src={Logo} alt="Logo" className="h-11 w-auto object-contain" />
            <div className="h-6 w-[1px] bg-slate-200" />
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
              Consola CMS
            </span>
          </div>

          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
            {isRegistering ? "Nuevo" : "Acceso"}{" "}
            <span className="text-primary block mt-1.5">
              {isRegistering ? "Administrador." : "Administrativo."}
            </span>
          </h2>
          <p className="text-slate-400 text-xs mt-3 font-medium leading-relaxed">
            {isRegistering
              ? "Crea una cuenta administrativa para gestionar el sistema."
              : "Ingresa con tu correo y PIN de administrador para gestionar el sitio."}
          </p>
        </div>

        {/* Mensaje de error / éxito */}
        <AnimatePresence mode="wait">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              data-cy="error-message"
              className={`mb-5 p-4 rounded-2xl text-xs font-bold tracking-wide flex items-center gap-3 border ${
                loginAttempts >= 3
                  ? "bg-amber-50/70 border-amber-200 text-amber-800"
                  : "bg-red-50/70 border-red-100 text-primary"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.3} stroke="currentColor" className="w-4 h-4 shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-5 p-4 rounded-2xl text-xs font-bold tracking-wide flex items-center gap-3 border bg-emerald-50/70 border-emerald-200 text-emerald-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.3} stroke="currentColor" className="w-4 h-4 shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campos Nombre y Apellido (solo para Registro) */}
          {isRegistering && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-3"
            >
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  placeholder="Juan"
                  value={formData.nombre}
                  onChange={handleChange}
                  required={isRegistering}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Apellido
                </label>
                <input
                  type="text"
                  name="apellido"
                  placeholder="Pérez"
                  value={formData.apellido}
                  onChange={handleChange}
                  required={isRegistering}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                />
              </div>
            </motion.div>
          )}

          {/* Campo Correo */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Correo de administrador
            </label>
            <input
              type="email"
              data-cy="email-input"
              name="email"
              placeholder="admin@castilla.edu.pe"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={!isRegistering && loginAttempts >= 3}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Campo PIN */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              PIN de acceso
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="pin"
                data-cy="password-input"
                placeholder="********"
                value={formData.pin}
                onChange={handleChange}
                required
                disabled={!isRegistering && loginAttempts >= 3}
                className="w-full px-4 py-3 pr-12 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={handleTogglePassword}
                disabled={!isRegistering && loginAttempts >= 3}
                aria-label={showPassword ? "Ocultar PIN" : "Mostrar PIN"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors disabled:opacity-50"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Confirmar PIN y Clave Maestra (solo para Registro) */}
          {isRegistering && (
            <>
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Confirmar PIN de acceso
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPin"
                  placeholder="********"
                  value={formData.confirmPin}
                  onChange={handleChange}
                  required={isRegistering}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Clave maestra de la institución
                </label>
                <input
                  type="password"
                  name="claveMaestra"
                  placeholder="Clave que te dio el colegio"
                  value={formData.claveMaestra}
                  onChange={handleChange}
                  required={isRegistering}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                />
                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">
                  Evita que cualquiera se autoasigne el rol de administrador. Se define en <code>backend/config.js</code>.
                </p>
              </motion.div>
            </>
          )}

          {/* Botón Principal */}
          <motion.button
            whileTap={!isRegistering && loginAttempts >= 3 ? {} : { scale: 0.99 }}
            type="submit"
            data-cy="submit-btn"
            disabled={(!isRegistering && loginAttempts >= 3) || cargando}
            className="w-full bg-slate-900 hover:bg-primary text-white font-bold text-xs uppercase tracking-wider py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-slate-900/10 hover:shadow-red-600/20 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed border-none pt-3 cursor-pointer"
          >
            {cargando
              ? "Procesando..."
              : isRegistering
              ? "Registrar Administrador"
              : "Ingresar a la consola"}
          </motion.button>
        </form>

        {/* Switcher de Login / Registro */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={toggleMode}
            className="text-xs text-slate-600 font-semibold hover:text-primary transition-colors cursor-pointer bg-transparent border-none"
          >
            {isRegistering
              ? "¿Ya tienes cuenta? Inicia sesión aquí"
              : "¿Nuevo administrador? Regístrate aquí"}
          </button>
        </div>

        {/* Volver */}
        <div className="mt-6 text-center border-t border-slate-100 pt-5">
          <Link
            to="/"
            className="text-xs text-slate-400 font-semibold hover:text-slate-700 transition-colors"
          >
            Volver al sitio principal
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
