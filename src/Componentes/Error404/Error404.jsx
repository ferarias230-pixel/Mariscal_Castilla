import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Error404 = () => {
  return (
    <section
      data-cy="error-404-section"
      className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-6 pt-24 pb-16 font-mono"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-xl w-full text-center border-2 border-slate-900 bg-white p-10 md:p-14 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]"
      >
        <span className="inline-block bg-primary text-white px-3 py-1 text-xs font-bold uppercase tracking-wider mb-6">
          Error 404
        </span>
        <h1 data-cy="error-404-title" className="text-4xl md:text-6xl font-black text-slate-900 uppercase tracking-tight mb-4">
          Página <span className="text-primary">no encontrada</span>
        </h1>
        <p className="text-slate-600 text-sm md:text-base font-sans leading-relaxed mb-10">
          La página que buscas no existe o fue movida a otra sección del portal institucional.
        </p>
        <Link
          to="/"
          data-cy="error-404-home-link"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-primary text-white font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-md transition-all"
        >
          Volver al Inicio
        </Link>
      </motion.div>
    </section>
  );
};

export default Error404;
