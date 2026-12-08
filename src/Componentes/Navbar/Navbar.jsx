import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../../assets/marilcal.png";

// Enlaces adaptados con nombres más formales
const navbarLinks = [
  { nid: 1, nombre: "Inicio", link: "/" },
  { nid: 2, nombre: "Nosotros", link: "/nosotros" },
  { nid: 3, nombre: "Gobierno Institucional", link: "/informacion" }, // Nombre más académico
  { nid: 4, nombre: "Propuesta Educativa", link: "/servicios" }, // Más afín a colegios
  { nid: 5, nombre: "Consultas y Ubicación", link: "/contactanos" }, // Enfoque privado
  { nid: 6, nombre: "Prensa & Blog", link: "/blog" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  return (
    <nav 
      data-cy="navbar" 
      aria-label="Navegación principal"
      className="site-navbar fixed top-0 left-0 w-full text-slate-900 z-[90]"
    >
      {/* Barra superior delgada decorativa (Típica de portales universitarios) */}
      <div className="h-1.5 bg-gradient-to-r from-primary via-amber-500 to-primary w-full" />

      <div className="max-w-7xl mx-auto px-6 py-3.5 flex justify-between items-center">
        
        {/* 🔴 LOGO INSTITUCIONAL (Más solemne) */}
        <Link to="/" data-cy="navbar-logo" className="flex items-center gap-4 group">
          <img 
            src={Logo} 
            alt="Logo Mariscal Castilla" 
            className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-102" 
          />
          <div className="flex flex-col border-l border-slate-300 pl-3">
            <h1 className="text-sm md:text-base font-serif font-bold uppercase tracking-wide leading-none text-slate-900">
              I.E.P. <span className="text-primary">Mariscal</span>
            </h1>
            <span className="text-[10px] md:text-xs font-sans font-semibold uppercase tracking-[0.18em] text-amber-600 leading-none mt-1">
              Castilla
            </span>
            <span className="text-[8px] font-medium text-slate-400 mt-0.5 tracking-wider hidden md:inline">
              Formación y Excelencia Académica
            </span>
          </div>
        </Link>

        {/* 🔴 ENLACES DE NAVEGACIÓN (ESCRITORIO) */}
        <div className="hidden xl:flex gap-6 items-center">
          <ul data-cy="nav-links-desktop" className="flex gap-6 items-center">
            {navbarLinks.map((link) => {
              const isActive = location.pathname === link.link;
              return (
                <li key={link.nid} className="relative">
                  <Link 
                    to={link.link} 
                    data-cy={`nav-link-desktop-${link.nid}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-xs font-bold uppercase tracking-wider transition-colors duration-200 py-2 ${
                      isActive ? "text-primary" : "text-slate-600 hover:text-primary"
                    }`}
                  >
                    {link.nombre}
                  </Link>
                  {/* Indicador elegante de página activa (Línea en color Oro/Ámbar) */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="absolute -bottom-[20px] left-0 right-0 h-[3px] bg-amber-500"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {/* Botón de Acceso a Intranet (Elegante y Formal) */}
          <Link 
            to="/login"
            data-cy="login-btn-desktop"
            className="text-xs font-bold uppercase tracking-wider bg-primary hover:bg-primary active:scale-[0.98] text-white px-5 py-2.5 rounded-lg transition-all duration-200 shadow-md shadow-red-900/10 hover:shadow-lg border border-red-700/50 flex items-center gap-2 ml-4"
          >
            <span>Intranet</span>
            <span className="text-amber-400 text-[10px]">●</span>
          </Link>
        </div>

        {/* 🔴 BOTÓN MENÚ MÓVIL */}
        <div className="xl:hidden">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            data-cy="menu-toggle"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="w-10 h-10 bg-slate-50 hover:bg-red-50 active:scale-95 rounded-xl flex items-center justify-center text-slate-700 hover:text-primary transition-all focus:outline-none cursor-pointer border border-slate-200/80"
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {isOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            )}
          </button>
        </div>

      </div>

      {/* 🔴 DESPLEGABLE MÓVIL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            data-cy="mobile-menu"
            id="mobile-navigation"
            className="xl:hidden bg-white border-t-2 border-amber-500/30 overflow-hidden shadow-xl"
          >
            <ul className="px-6 pt-6 pb-4 space-y-2.5">
              {navbarLinks.map((link) => {
                const isActive = location.pathname === link.link;
                return (
                  <motion.li 
                    key={link.nid}
                    whileTap={{ scale: 0.99 }}
                  >
                    <Link
                      to={link.link}
                      onClick={() => setIsOpen(false)}
                      data-cy={`nav-link-mobile-${link.nid}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center justify-between px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${
                        isActive 
                          ? "bg-primary text-white shadow-md shadow-red-950/25 border-l-4 border-amber-500" 
                          : "text-slate-700 bg-slate-50 hover:bg-slate-100 border-l-4 border-transparent"
                      }`}
                    >
                      <span>{link.nombre}</span>
                      <span className="text-[10px] text-amber-500">▼</span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>

            {/* Botón de Intranet Móvil */}
            <div className="px-6 pb-6">
              <motion.div whileTap={{ scale: 0.99 }}>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  data-cy="login-btn-mobile"
                  className="flex items-center justify-center gap-2.5 w-full px-4 py-3.5 rounded-lg bg-primary hover:bg-primary text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-red-950/20"
                >
                  <span>Portal Intranet Académica</span>
                  <span>🎓</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;