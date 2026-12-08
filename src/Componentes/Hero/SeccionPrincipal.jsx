import React from "react";

import { motion } from "framer-motion";



const HeroInscripcion = () => {

  return (

    <section

      data-cy="hero-inscripcion-section"

      className="relative w-full min-h-[90vh] bg-slate-50 flex items-center overflow-hidden font-sans py-16 lg:py-24"

    >

      {/* Elementos Orgánicos de Fondo (Círculos difuminados de alta gama) */}

      <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-10 right-[-10%] w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none" />



      <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">

       

        {/* LADO IZQUIERDO: Copywriting y CTA Dinámicos (7 Columnas) */}

        <div className="lg:col-span-7 flex flex-col justify-center">

         

          {/* Badge de Admisión Soft */}

          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-full w-fit mb-8 shadow-sm">

            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>

            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest font-mono">

              Admisión Secundaria 2026

            </span>

          </div>



          {/* Título Fluido y Moderno */}

          <h1

            data-cy="hero-inscripcion-title"

            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black text-slate-900 leading-[1.1] tracking-tight mb-6"

          >

            Donde el potencial <br />

            se convierte en <span className="text-primary relative inline-block">

              Excelencia

              <span className="absolute left-0 bottom-1 w-full h-[6px] bg-amber-500/30 -z-10 rounded-full"></span>

            </span>

          </h1>



          <p className="text-slate-600 text-sm md:text-base leading-relaxed font-normal mb-10 max-w-xl">

            Preparamos a los estudiantes de secundaria para los retos globales del mañana. Nuestro modelo educativo combina un alto rigor académico bilingüe con el desarrollo de la inteligencia socioemocional y tecnológica.

          </p>



          {/* ÁREA DE BOTONES REDISEÑADA AL 100% */}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5 mb-12">

           

            {/* Botón Primario: Rojo Carmesí con Sombra Suave */}

            <button

              type="button"

              className="bg-primary hover:bg-primary active:scale-[0.98] text-white px-8 py-4.5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-lg shadow-slate-900/10 hover:shadow-xl text-center cursor-pointer border-none"

            >

              Iniciar Postulación

            </button>

           

            {/* Botón Secundario: Estilo Translúcido Glassmorphic de Alta Respuesta */}

            <button

              type="button"

              onClick={() => alert("Abriendo programación de visitas virtuales y presenciales...")}

              className="bg-white hover:bg-slate-100 hover:border-slate-400/60 active:scale-[0.98] text-slate-800 border border-slate-300/80 px-8 py-4.5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all duration-300 text-center shadow-md shadow-slate-200/50 hover:shadow-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40"

            >

              Agendar Visita Guiada

            </button>



          </div>



          {/* Métricas de Confianza Minimalistas */}

          <div className="border-t border-slate-200/60 pt-8 grid grid-cols-3 gap-4 md:gap-8 max-w-lg">

            <div>

              <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono">A++</p>

              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-1">Categoría Académica</p>

            </div>

            <div className="border-l border-slate-200/80 pl-4 md:pl-8">

              <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono">100%</p>

              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-1">Plana Docente Certificada</p>

            </div>

            <div className="border-l border-slate-200/80 pl-4 md:pl-8">

              <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono">Bilingüe</p>

              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-1">Inglés Intensivo</p>

            </div>

          </div>



        </div>



        {/* LADO DERECHO: Composición de Diseño Orgánico (5 Columnas) */}

        <div className="lg:col-span-5 relative flex justify-center items-center">

         

          {/* Círculo de Fondo decorativo */}

          <div className="absolute w-[105%] aspect-square bg-gradient-to-tr from-amber-500/10 to-primary/10 rounded-full pointer-events-none z-0 blur-md" />



          {/* Tarjeta de Imagen Principal con Bordes Orgánicos */}

          <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-3xl bg-white p-3 shadow-2xl border border-slate-200/60">

            <div className="overflow-hidden rounded-2xl relative group">

              <img

                data-cy="hero-inscripcion-image"

                src="https://blogs.ucontinental.edu.pe/wp-content/uploads/2019/07/Que-es-realmente-la-innovaci%C3%B3n-y-por-que-debemos-fomentarla-desde-el-colegio-universidad-continental-4.jpg"

                alt="Estudiante en ambiente de ciencias de vanguardia"

                className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-105"

              />

              {/* Overlay sutil */}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-60 pointer-events-none" />

            </div>

          </div>



          {/* Tag Flotante Orgánico "Cambridge Prep" */}

          <motion.div

            initial={{ y: 20, opacity: 0 }}

            animate={{ y: 0, opacity: 1 }}

            transition={{ delay: 0.6, duration: 0.5 }}

            className="absolute -bottom-6 -left-4 md:-left-8 bg-white border border-slate-200 p-5 rounded-2xl shadow-xl z-20 max-w-[210px] flex gap-4 items-start"

          >

            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">

              <span className="text-primary text-lg font-bold">🇬🇧</span>

            </div>

            <div>

              <h4 className="font-serif font-extrabold text-slate-900 text-xs leading-snug">Socio Cambridge</h4>

              <p className="text-[10px] text-slate-500 mt-1 font-light leading-relaxed">Certificación internacional integrada desde el aula escolar.</p>

            </div>

          </motion.div>



        </div>



      </div>

    </section>

  );

};



export default HeroInscripcion;