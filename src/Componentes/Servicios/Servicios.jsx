import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical,
  BookOpen,
  Landmark,
  Wrench,
  HeartHandshake,
  Trophy,
  Music4,
  Palette,
} from "lucide-react";
import configData from "../../config.json";

const serviciosEducativos = [
  {
    titulo: "Matemática, Ciencia y Tecnología",
    nivel: "Área Curricular Básica",
    descripcion: "Desarrollo del pensamiento lógico-matemático, resolución de problemas complejos, indagación científica y experimentación en entornos controlados y laboratorios.",
    Icono: FlaskConical,
    imagen: "https://images.unsplash.com/photo-1636466483774-452051767f4a?w=800&q=80",
    detalles: [
      "Álgebra, Geometría, Trigonometría y Estadística.",
      "Biología, Física Elemental y Química Orgánica.",
      "Indagación científica y proyectos para la feria Eureka.",
      "Uso de tecnología aplicada a las ciencias exactas."
    ]
  },
  {
    titulo: "Comunicación, Literatura y Lenguas",
    nivel: "Área Curricular Básica",
    descripcion: "Potenciamos las competencias comunicativas y la apreciación artística literaria mediante la comprensión lectora crítica, la producción de textos complejos y la expresión oral.",
    Icono: BookOpen,
    imagen: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80",
    detalles: [
      "Comprensión lectora avanzada y análisis literario.",
      "Producción de textos académicos y ensayos.",
      "Oratoria, debates y argumentación formal.",
      "Idioma extranjero: Inglés técnico y comunicativo."
    ]
  },
  {
    titulo: "Ciencias Sociales y Ciudadanía",
    nivel: "Área Curricular Básica",
    descripcion: "Formación en valores cívicos, conocimiento de nuestra historia nacional y regional, y desarrollo del pensamiento crítico frente a los procesos geográficos y económicos mundiales.",
    Icono: Landmark,
    imagen: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80",
    detalles: [
      "Historia del Perú, Geografía y Economía política.",
      "Desarrollo Personal, Ciudadanía y Cívica (DPCC).",
      "Identidad nacional y rescate de las raíces de la Región Junín.",
      "Preparación ética y democrática para la vida comunitaria."
    ]
  },
  {
    titulo: "Educación para el Trabajo",
    nivel: "Orientación Técnica",
    descripcion: "Módulos de formación técnica y emprendimiento orientados a dotar al estudiante de habilidades prácticas e innovadoras para insertarse con éxito en el entorno productivo moderno.",
    Icono: Wrench,
    imagen: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&q=80",
    detalles: [
      "Diseño y desarrollo de proyectos de emprendimiento.",
      "Gestión comercial, financiera y planes de negocio.",
      "Módulos introductorios a la computación y herramientas digitales.",
      "Uso responsable y productivo de la tecnología."
    ]
  },
  {
    titulo: "Acompañamiento y Tutoría (TOE)",
    nivel: "Soporte Psicopedagógico",
    descripcion: "Servicio integral enfocado en el bienestar socioafectivo y cognitivo de cada estudiante. Prevenimos situaciones de riesgo escolar y fortalecemos la salud emocional dentro del aula.",
    Icono: HeartHandshake,
    imagen: "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80",
    detalles: [
      "Monitoreo socioafectivo continuo y consejería personalizada.",
      "Prevención activa del bullying, acoso escolar y conductas de riesgo.",
      "Escuela para Padres: Charlas informativas y talleres familiares.",
      "Orientación vocacional para alumnos de cuarto y quinto de secundaria."
    ]
  },
  {
    titulo: "Selecciones Deportivas",
    nivel: "Alta Competencia Escolar",
    descripcion: "Fomentamos la disciplina, el trabajo en equipo y el acondicionamiento físico a través de disciplinas que defienden con orgullo nuestros colores institucionales.",
    Icono: Trophy,
    imagen: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80",
    detalles: [
      "Entrenamiento competitivo en fútbol, vóley, básquet y atletismo.",
      "Participación activa en los Juegos Escolares Deportivos Nacionales.",
      "Desarrollo de la resiliencia, salud física y buenos hábitos de vida.",
      "Torneos internos y campeonatos intercolegiales en Huancayo."
    ]
  },
  {
    titulo: "Banda de Músicos y Escolta Real",
    nivel: "Tradición e Identidad",
    descripcion: "Nuestros elencos cívicos y artísticos representan la máxima expresión de marcialidad, elegancia y orgullo de la comunidad castillista en cada presentación pública.",
    Icono: Music4,
    imagen: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&q=80",
    detalles: [
      "Histórica Banda de Músicos escolar con instrumentación completa.",
      "Escolta Real de Varones y Damas entrenada en alta disciplina cívica.",
      "Presentaciones estelares en desfiles provinciales y regionales.",
      "Ensayos estructurados de teoría musical y expresión corporal."
    ]
  },
  {
    titulo: "Talleres Artísticos y Culturales",
    nivel: "Expresión Creativa",
    descripcion: "Espacios de creación dedicados a potenciar el talento artístico innato de los estudiantes mediante la revalorización de nuestras danzas folclóricas, la música y el teatro.",
    Icono: Palette,
    imagen: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80",
    detalles: [
      "Taller de Danzas Tradicionales de la sierra central del Perú.",
      "Clases de teatro, dramatización y desenvolvimiento escénico.",
      "Artes plásticas, dibujo, pintura y diseño creativo.",
      "Festivales culturales anuales y exposiciones abiertas al público."
    ]
  }
];

const Servicios = () => {
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const location = useLocation();

  useEffect(() => {
    document.body.style.overflow = servicioSeleccionado ? "hidden" : "unset";
  }, [servicioSeleccionado]);

  useEffect(() => {
    if (location.state?.curso) {
      const cursoEncontrado = serviciosEducativos.find(s => s.titulo === location.state.curso);
      if (cursoEncontrado) setServicioSeleccionado(cursoEncontrado);
    }
  }, [location]);

  return (
    <section data-cy="servicios-section" className="relative min-h-screen bg-slate-50 text-slate-900 py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-end border-b border-slate-200 pb-10">
          <motion.div className="lg:col-span-7" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="text-primary font-mono text-xs uppercase tracking-[0.3em] font-extrabold block mb-3">// PROPUESTA PEDAGÓGICA Y CURRICULAR</span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 uppercase leading-[0.98]">Estructura <br /><span className="text-primary">Educativa.</span></h1>
          </motion.div>
          <motion.div className="lg:col-span-5" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <p className="text-slate-600 text-sm md:text-base font-normal leading-relaxed">Explora las áreas curriculares obligatorias, programas de acompañamiento socioemocional y talleres co-curriculares diseñados para dar soporte a las necesidades de nuestros estudiantes.</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviciosEducativos.map((servicio, index) => {
            const esAncho = index === 0 || index === 4 || index === 7;
            const Icono = servicio.Icono;
            return (
              <motion.div key={index} className={`bg-white p-8 border border-slate-200/80 rounded-2xl shadow-sm flex flex-col justify-between group relative overflow-hidden cursor-pointer transition-shadow duration-300 hover:shadow-lg ${esAncho ? "lg:col-span-2" : "lg:col-span-1"}`} onClick={() => setServicioSeleccionado(servicio)} whileHover={{ borderColor: "#cbd5e1", y: -3 }}>
                <div className="absolute top-6 right-8 text-[4rem] font-black text-slate-100/70 select-none font-mono group-hover:text-red-50 transition-colors leading-none">{String(index + 1).padStart(2, "0")}</div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center mb-8 group-hover:bg-primary transition-colors">
                    <Icono size={22} strokeWidth={1.75} />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest font-extrabold text-primary block mb-2">{servicio.nivel}</span>
                  <h3 className={`font-black text-slate-900 uppercase tracking-tight mb-4 group-hover:text-primary transition-colors ${esAncho ? "text-2xl md:text-3xl" : "text-xl"}`}>{servicio.titulo}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-4">{servicio.descripcion}</p>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-100 text-[10px] font-mono font-bold uppercase tracking-wider group-hover:text-primary transition-colors">[ Leer especificación ]</div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {servicioSeleccionado && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 z-0 bg-slate-950/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setServicioSeleccionado(null)} />
            <motion.div className="relative z-10 bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 shadow-2xl" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-slate-200">
                <div className="md:col-span-5 h-56 md:h-auto bg-slate-100 relative overflow-hidden">
                  <img
                    src={servicioSeleccionado.imagen}
                    className="w-full h-full object-cover"
                    alt={servicioSeleccionado.titulo}
                  />
                  {/* Degradado sutil hacia el panel oscuro, solo visible en desktop */}
                  <div className="hidden md:block absolute inset-y-0 right-0 w-16 bg-gradient-to-r from-transparent to-slate-900/40 pointer-events-none" />
                </div>
                <div className="md:col-span-7 p-8 bg-slate-900 text-white flex flex-col justify-center">
                  <span className="text-primary font-mono text-[10px] uppercase font-bold">{servicioSeleccionado.nivel}</span>
                  <h2 className="text-xl md:text-2xl font-black uppercase">{servicioSeleccionado.titulo}</h2>
                </div>
              </div>
              <div className="p-8 bg-white">
                <p className="text-slate-600 text-sm mb-6">{servicioSeleccionado.descripcion}</p>
                <div className="space-y-3 mb-8">
                  {servicioSeleccionado.detalles.map((d, i) => <div key={i} className="flex gap-2 text-xs"><span className="text-primary font-bold">▪</span>{d}</div>)}
                </div>
                <button onClick={() => setServicioSeleccionado(null)} className="w-full bg-slate-900 hover:bg-primary active:scale-[0.99] text-white py-4 rounded-xl font-mono font-bold text-xs uppercase cursor-pointer transition-all">Volver al índice</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Servicios;