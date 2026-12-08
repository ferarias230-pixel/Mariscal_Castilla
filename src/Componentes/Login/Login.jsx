import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../../assets/marilcal.png";
import { authAPI } from "../../api";
import Swal from "sweetalert2";

const Login = () => {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [cargando, setCargando] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
  });

const handleAdminGateway = async () => {
  const { value: gatewayPassword, isConfirmed } = await Swal.fire({
    title: "🔐 Consola Maestra",
    text: "Ingrese la clave de seguridad interna",
    input: "password",
    inputPlaceholder: "Clave de acceso",
    inputAttributes: {
      autocapitalize: "off",
      autocorrect: "off",
      autocomplete: "off",
    },
    showCancelButton: true,
    confirmButtonText: "Ingresar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#64748b",
    background: "#0f172a",
    color: "#ffffff",
    allowOutsideClick: false,
    reverseButtons: true,
    focusConfirm: false,
    inputValidator: (value) => {
      if (!value) {
        return "Debe ingresar la clave.";
      }
    },
  });

  if (!isConfirmed) return;

  if (gatewayPassword === "232") {
    await Swal.fire({
      icon: "success",
      title: "Acceso autorizado",
      text: "Bienvenido a la Consola CMS",
      timer: 1500,
      showConfirmButton: false,
      background: "#0f172a",
      color: "#ffffff",
    });

    navigate("/admin-login");
  } else {
    Swal.fire({
      icon: "error",
      title: "Acceso denegado",
      text: "La clave de seguridad es incorrecta.",
      confirmButtonText: "Aceptar",
      confirmButtonColor: "#dc2626",
      background: "#0f172a",
      color: "#ffffff",
    });
  }
};

  const handleForgotPassword = async () => {
    const { value: recoveryEmail, isConfirmed } = await Swal.fire({
      title: "Recuperar contraseña",
      text: "Ingresa tu correo registrado y te enviaremos instrucciones para restablecerla.",
      input: "email",
      inputPlaceholder: "ejemplo@castilla.edu.pe",
      inputAttributes: {
        autocapitalize: "off",
        autocorrect: "off",
      },
      showCancelButton: true,
      confirmButtonText: "Enviar enlace",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      background: "#0f172a",
      color: "#ffffff",
      reverseButtons: true,
      focusConfirm: false,
      inputValidator: (value) => {
        if (!value) {
          return "Debe ingresar un correo.";
        }
        if (!/\S+@\S+\.\S+/.test(value)) {
          return "Ingresa un correo válido.";
        }
      },
    });

    if (!isConfirmed) return;

    try {
      setCargando(true);
      // Si ya tienes un endpoint para esto (p. ej. authAPI.forgotPassword), reemplaza esta línea por la llamada real:
      // await authAPI.forgotPassword({ correo: recoveryEmail });

      await Swal.fire({
        icon: "success",
        title: "Enlace enviado",
        text: `Si ${recoveryEmail} está registrado, recibirás un correo con instrucciones para restablecer tu contraseña.`,
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#dc2626",
        background: "#0f172a",
        color: "#ffffff",
      });
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "No se pudo enviar",
        text: err.message || "Ocurrió un error al procesar la solicitud. Intenta nuevamente.",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#dc2626",
        background: "#0f172a",
        color: "#ffffff",
      });
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errorMessage && loginAttempts < 3) setErrorMessage("");
  };

  const handleRegister = async () => {
    try {
      setCargando(true);
      await authAPI.register({
        nombre: formData.nombre,
        apellido: formData.apellido,
        correo: formData.email,
        contrasena: formData.password,
      });

      // Mismo estilo visual que el modal de la Consola CMS (fondo oscuro, acento rojo)
      await Swal.fire({
        icon: "success",
        title: "Registro exitoso",
        text: "Tu cuenta se creó correctamente. Ya puedes iniciar sesión.",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#dc2626",
        background: "#0f172a",
        color: "#ffffff",
      });

      setFormData({ nombre: "", apellido: "", email: "", password: "" });
      setIsRegister(false);
    } catch (err) {
      setErrorMessage(err.message || "No se pudo completar el registro.");

      await Swal.fire({
        icon: "error",
        title: "No se pudo registrar",
        text: err.message || "Ocurrió un error al crear la cuenta. Intenta nuevamente.",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#dc2626",
        background: "#0f172a",
        color: "#ffffff",
      });
    } finally {
      setCargando(false);
    }
  };

  const handleLogin = async () => {
    if (loginAttempts >= 3) return;

    try {
      setCargando(true);
      const { usuario } = await authAPI.login({
        correo: formData.email,
        contrasena: formData.password,
      });

      setLoginAttempts(0);
      // Guardamos la sesión localmente (el usuario ya viene validado por la BD)
      localStorage.setItem("session", JSON.stringify(usuario));
      navigate("/dashboard");
    } catch (err) {
      const nuevosIntentos = loginAttempts + 1;
      setLoginAttempts(nuevosIntentos);

      if (nuevosIntentos >= 3) {
        setErrorMessage("Has superado el límite de 3 intentos. Acceso bloqueado.");
      } else {
        setErrorMessage(`Credenciales inválidas (Intento ${nuevosIntentos} de 3)`);
      }
    } finally {
      setCargando(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loginAttempts >= 3) return;
    setErrorMessage("");

    if (isRegister) {
      handleRegister();
    } else {
      handleLogin();
    }
  };

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setErrorMessage("");
  };

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="auth-page auth-page--student min-h-screen w-full flex font-sans overflow-hidden relative">
      
      {/* 🔴 BLOQUE IZQUIERDO: FORMULARIO DE ACCESO PREMIUM */}
      <div className="auth-panel-form w-full lg:w-[45%] flex flex-col justify-between p-8 md:p-12 bg-white relative z-10 shadow-2xl shadow-slate-200">
        
        {/* Contenedor espaciador superior para centrar el formulario */}
        <div className="my-auto w-full max-w-sm mx-auto">
          {/* Logo y Encabezado de la Plataforma */}
          <div className="mb-10 text-left">
            <div className="flex items-center gap-3 mb-6">
              <img src={Logo} alt="Logo" className="h-11 w-auto object-contain" />
              <div className="h-6 w-[1px] bg-slate-200" />
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                Portal Intranet
              </span>
            </div>
            
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
              {isRegister ? "Crear una" : "Ingresar a tu"}{" "}
              <span className="text-primary block mt-1.5">{isRegister ? "Cuenta." : "Espacio."}</span>
            </h2>
            <p className="text-slate-400 text-xs mt-3 font-medium leading-relaxed">
              {isRegister 
                ? "Regístrate para formar parte de nuestra comunidad académica." 
                : "Usa tus credenciales asignadas para acceder al ecosistema."}
            </p>
          </div>

          {/* MENSAJE DE ERROR DINÁMICO */}
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                data-cy="error-message"
                className={`mb-6 p-4 rounded-2xl text-xs font-bold tracking-wide flex items-center gap-3 border ${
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
          </AnimatePresence>

          {/* FORMULARIO */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* INPUTS NOMBRE Y APELLIDO (solo en modo registro) */}
            {isRegister && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Nombre
                  </label>
                  <input
                    type="text"
                    data-cy="nombre-input"
                    name="nombre"
                    placeholder="Juan"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Apellido
                  </label>
                  <input
                    type="text"
                    data-cy="apellido-input"
                    name="apellido"
                    placeholder="Pérez"
                    value={formData.apellido}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800"
                  />
                </div>
              </div>
            )}

            {/* INPUT CORREO */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Identificación o Correo
              </label>
              <input
                type="email"
                data-cy="email-input"
                name="email"
                placeholder="ejemplo@castilla.edu.pe"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loginAttempts >= 3 && !isRegister}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            {/* INPUT CONTRASEÑA */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Contraseña de Acceso
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[10px] font-bold tracking-wide text-primary hover:underline bg-transparent border-none cursor-pointer"
                  >
                    ¿Olvidaste tu clave?
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  data-cy="password-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loginAttempts >= 3 && !isRegister}
                  className="w-full px-4 py-3.5 pr-12 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-primary focus:bg-white transition-all outline-none font-medium text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                />

                <button
                  type="button"
                  onClick={handleTogglePassword}
                  disabled={loginAttempts >= 3 && !isRegister}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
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

            {/* BOTÓN SUBMIT PRINCIPAL */}
            <motion.button
              whileTap={loginAttempts >= 3 ? {} : { scale: 0.99 }}
              type="submit"
              data-cy="submit-btn"
              disabled={(loginAttempts >= 3 && !isRegister) || cargando}
              className="w-full bg-slate-900 hover:bg-primary text-white font-bold text-xs uppercase tracking-wider py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-slate-900/10 hover:shadow-red-600/20 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed border-none mt-2 cursor-pointer"
            >
              {cargando ? "Procesando..." : isRegister ? "Completar Registro" : "Iniciar Sesión"}
            </motion.button>
          </form>

          {/* INTERCAMBIADOR DE MODOS O PARAVENTAS */}
          <div className="mt-8 text-center border-t border-slate-100 pt-6">
            <button
              onClick={handleToggleMode}
              className="text-xs text-slate-500 font-semibold hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
            >
              {isRegister ? (
                <>¿Ya eres miembro? <span className="text-primary font-bold underline">Entra aquí</span></>
              ) : (
                <>¿Eres nuevo estudiante? <span className="text-primary font-bold underline">Regístrate</span></>
              )}
            </button>
          </div>
        </div>

        {/* 🛠️ ACCESO EXCLUSIVO CMS/ADMINISTRADOR DE DATOS */}
        <div className="w-full max-w-sm mx-auto pt-4 flex items-center justify-between gap-3">
          <Link
            to="/"
            data-cy="login-return-home"
            className="text-[10px] font-bold uppercase tracking-wide text-slate-400 hover:text-primary transition-colors"
          >
            Volver al sitio
          </Link>
          <button
            type="button"
            onClick={handleAdminGateway}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary bg-slate-50 hover:bg-red-50 px-3 py-2 rounded-xl transition-all border border-slate-100 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
            </svg>
            Consola CMS
          </button>
        </div>

      </div>

      {/* 🔴 BLOQUE DERECHO: BRANDING VISUAL UNIVERSITARIO */}
      <div className="auth-panel-brand hidden lg:flex lg:w-[55%] bg-slate-900 items-center justify-center p-16 relative">
        <div className="max-w-md relative z-10 text-white">
          <span className="text-primary font-black text-xs uppercase tracking-widest block mb-4">
            Ecosistema Digital
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-6">
            Formación Integral, <br /> Excelencia y <span className="text-primary">Futuro.</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed font-normal">
            Accede a tus asignaturas, notas oficiales, horarios de clase y mantén comunicación directa con el cuerpo docente de la Institución Educativa Mariscal Castilla.
          </p>
          
          <div className="flex gap-8 mt-12 border-t border-white/10 pt-8">
            <div>
              <p className="text-2xl font-black text-white">91</p>
              <p className="text-slate-500 text-[11px] uppercase tracking-wide font-bold mt-1">Secciones activas</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">100%</p>
              <p className="text-slate-500 text-[11px] uppercase tracking-wide font-bold mt-1">Gestión Online</p>
            </div>
          </div>
        </div>

        {/* Círculos de luz ambiental corporativos de fondo */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-800 rounded-full blur-[80px] pointer-events-none" />
      </div>

    </div>
  );
};

export default Login;