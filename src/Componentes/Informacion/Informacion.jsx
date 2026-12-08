import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import imgDocentes from "../../assets/docentes.png";
import imgDirectora from "../../assets/directora-maria.jpeg";
import imgSubdirectorEdson from "../../assets/subdirector-edson.jpeg";
import { docentesAPI, urlImagenCompleta } from "../../api";

const InformacionInstitucional = () => {
  const [activeTab, setActiveTab] = useState("niveles");

  const directiva = [
    { cargo: "Directora", nombre: "María Esther Márquez Rondán", detalle: "Gestión institucional y pedagógica integral.", foto: imgDirectora },
    { cargo: "Subdirector", nombre: "Edson Garay Díaz", detalle: "Supervisión del área curricular mañana y tarde.", foto: imgSubdirectorEdson },
    { cargo: "Subdirector", nombre: "Máximo Teodosio Arauco Pérez", detalle: "Coordinación de talleres y Educación para el Trabajo." },
    { cargo: "Asesor", nombre: "Eduardo Párraga Peñalosa", detalle: "Asesoría a la gestión institucional." }
  ];

  // Docentes reales guardados en la tabla `docentes` de la BD,
  // administrables desde el Panel de Control > Docentes.
  const [docentesLista, setDocentesLista] = useState([]);
  const [cargandoDocentes, setCargandoDocentes] = useState(true);

  useEffect(() => {
    docentesAPI
      .list()
      .then((data) => setDocentesLista(Array.isArray(data) ? data : []))
      .catch((err) => console.error("No se pudieron cargar los docentes:", err))
      .finally(() => setCargandoDocentes(false));
  }, []);

  const niveles = [
    { 
      grado: "Educación Secundaria Común", 
      turno: "Mañana y Tarde (91 Secciones)", 
      desc: "Formación científica, humanística y tecnológica basada en competencias del Currículo Nacional. Preparación sólida para el ciclo superior.",
      badge: "Obligatorio" 
    },
    { 
      grado: "Variante Técnica (EPT)", 
      turno: "Talleres a contraturno", 
      desc: "Especialidades técnicas enfocadas en la empleabilidad y emprendimiento: Computación, Electrónica, Mecánica, Confección Textil, entre otros.",
      badge: "Especialidad" 
    }
  ];

  return (
    <section data-cy="info-section" className="min-h-screen bg-slate-50 text-slate-900 pt-36 pb-28 px-6 relative overflow-hidden font-sans">
      
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#000_2px,transparent_2px),linear-gradient(to_bottom,#000_2px,transparent_2px)] bg-[size:30px_30px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* ENCABEZADO ESTRUCTURAL */}
        <motion.div 
          className="mb-14 border border-slate-200 bg-white p-8 md:p-12 rounded-2xl shadow-lg shadow-slate-900/5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center bg-primary/10 text-primary px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4">
            Estructura Organizacional
          </div>
          <h1 data-cy="info-title" className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight uppercase mb-4">
            Información / <span className="text-primary">Institucional</span>
          </h1>
          <p className="text-slate-600 text-sm md:text-base max-w-3xl font-normal leading-relaxed border-t border-slate-200 pt-4">
            Conoce los niveles educativos, nuestro equipo docente y el cuerpo directivo que lidera la excelencia académica de nuestra emblemática institución.
          </p>
        </motion.div>

        {/* SELECTOR DE PESTAÑAS */}
        <div data-cy="info-tabs" className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-12">
          {[
            { id: "niveles", label: "Niveles de Estudio" },
            { id: "docentes", label: "Plana Docente" },
            { id: "directiva", label: "Cuerpo Directivo" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-cy={`tab-${tab.id}`}
              className={`w-full py-4 px-3 text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 ${
                activeTab === tab.id 
                  ? "bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/10" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENIDO */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === "niveles" && (
              <motion.div key="niveles" data-cy="panel-niveles" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {niveles.map((nivel, idx) => (
                  <div key={idx} data-cy={`nivel-card-${idx}`} className="bg-white p-8 border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-lg">
                    <div>
                      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
                        <span className="text-[10px] font-bold uppercase bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full">{nivel.badge}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Programa académico</span>
                      </div>
                      <h3 data-cy={`nivel-grado-${idx}`} className="text-lg font-black text-slate-900 uppercase mb-3">{nivel.grado}</h3>
                      <p className="text-xs font-bold text-primary mb-4 bg-primary/10 py-2 px-3 rounded-lg">Turnos: {nivel.turno}</p>
                      <p className="text-slate-600 text-sm leading-relaxed">{nivel.desc}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "docentes" && (
              <motion.div key="docentes" data-cy="panel-docentes" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 md:p-12 overflow-hidden hover:shadow-lg transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* COLUMNA DE TEXTO (OCUPA 7/12) */}
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">// REGISTRO_PLANA_DOCENTE</h3>
                    <p className="text-slate-700 text-xs md:text-sm font-sans leading-relaxed">
                      Contamos con una robusta plana de <strong>~154 profesores calificados</strong>. Nuestros educadores participan constantemente en capacitaciones del MINEDU y la UGEL Huancayo, asegurando la excelencia pedagógica en nuestra emblemática institución.
                    </p>
                    <div className="flex items-center gap-3 bg-slate-50 p-4 border border-slate-200 rounded-xl mt-2">
                        <span className="text-3xl font-black text-slate-900">154</span>
                        <p className="text-[10px] text-slate-600 uppercase font-bold leading-tight">Profesores de Educación Secundaria<br/>en actividad regular.</p>
                    </div>
                  </div>

                  {/* COLUMNA DE IMAGEN SUSTITUTA (OCUPA 5/12) */}
                  {/* Esta columna sustituye al cuadro azul marino */}
                  <div className="lg:col-span-5 flex items-center justify-center p-3 border border-slate-200 rounded-2xl bg-slate-50 h-full min-h-[250px]">
                    <img 
                      src={imgDocentes} 
                      alt="Personal Docente Institucional" 
                      className="max-h-full max-w-full object-contain filter grayscale hover:grayscale-0 transition-all duration-300 rounded-xl"
                      data-cy="docentes-image"
                    />
                  </div>

                </div>

                {/* LISTADO DE DOCENTES (nombre + celular) DESDE LA BASE DE DATOS */}
                <div data-cy="docentes-lista-section" className="mt-10 pt-8 border-t border-slate-200">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-4">Directorio docente</h4>

                  {cargandoDocentes && (
                    <p className="text-xs text-slate-500 font-sans">Cargando docentes...</p>
                  )}

                  {!cargandoDocentes && docentesLista.length === 0 && (
                    <p className="text-xs text-slate-500 font-sans">Aún no hay docentes registrados.</p>
                  )}

                  <div data-cy="docentes-lista-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {docentesLista.map((docente) => (
                      <div
                        key={docente.id}
                        data-cy={`docente-card-${docente.id}`}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-3 transition-colors hover:bg-white hover:border-slate-300"
                      >
                        {docente.foto_url ? (
                          <img
                            src={urlImagenCompleta(docente.foto_url)}
                            alt={`${docente.nombre} ${docente.apellido}`}
                            className="w-9 h-9 rounded-full object-cover shrink-0 border-2 border-slate-900"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextSibling.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <div
                          className="w-9 h-9 bg-primary text-white shrink-0 font-black text-xs items-center justify-center border-2 border-slate-900"
                          style={{ display: docente.foto_url ? "none" : "flex" }}
                        >
                          {docente.nombre.charAt(0)}{docente.apellido.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p data-cy={`docente-nombre-${docente.id}`} className="text-xs font-black text-slate-900 uppercase truncate">
                            {docente.nombre} {docente.apellido}
                          </p>
                          {docente.cargo && (
                            <p className="text-[10px] text-primary font-bold uppercase truncate">{docente.cargo}</p>
                          )}
                          <p data-cy={`docente-celular-${docente.id}`} className="text-[11px] text-slate-600 font-sans">📱 {docente.celular}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "directiva" && (
              <motion.div key="directiva" data-cy="panel-directiva" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {directiva.map((miembro, idx) => (
                  <div key={idx} data-cy={`directiva-card-${idx}`} className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex items-start gap-4 hover:-translate-y-0.5 hover:shadow-lg transition-all">
                    {miembro.foto ? (
                      <img
                        src={miembro.foto}
                        alt={miembro.nombre}
                        data-cy={`directiva-foto-${idx}`}
                        className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-slate-900"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-slate-900 text-white shrink-0 font-black text-sm flex items-center justify-center border-2 border-slate-900 rounded-full">{miembro.cargo.charAt(0)}</div>
                    )}
                    <div>
                      <p data-cy={`directiva-cargo-${idx}`} className="text-[9px] font-bold uppercase text-primary mb-1">&gt; {miembro.cargo}</p>
                      <h4 data-cy={`directiva-nombre-${idx}`} className="text-sm font-black text-slate-900 uppercase mb-2">{miembro.nombre}</h4>
                      <p className="text-xs font-sans text-slate-600 font-normal leading-relaxed">{miembro.detalle}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default InformacionInstitucional;