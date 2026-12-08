import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import configData from "../../config.json";

// Enlace del himno cantado (SoundCloud) que compartiste
const HIMNO_SOUNDCLOUD_URL = "https://soundcloud.com/user-710914568/himno-cantado";

const Nosotros = () => {
  // Estado para colores (vinculado a tu configuración global)
  const [colors, setColors] = useState({
    primary: configData.primary || "#991b1b",
  });

  // Estado del reproductor de audio (himno) vía SoundCloud Widget API
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const widgetRef = useRef(null);
  const iframeIdRef = useRef("himno-sc-player");
  const widgetCreatedRef = useRef(false);

  useEffect(() => {
    const savedColors = localStorage.getItem("cms_color_global");
    if (savedColors) setColors(JSON.parse(savedColors));
  }, []);

  // Crea el widget de SoundCloud apuntando al <iframe> oculto
  const createWidget = () => {
    if (widgetCreatedRef.current) return; // evita crearlo dos veces (Hot Reload / StrictMode)
    const iframeEl = document.getElementById(iframeIdRef.current);
    if (!iframeEl || !window.SC || !window.SC.Widget) return;

    widgetCreatedRef.current = true;
    widgetRef.current = window.SC.Widget(iframeEl);

    widgetRef.current.bind(window.SC.Widget.Events.READY, () => {
      setPlayerReady(true);
    });
    widgetRef.current.bind(window.SC.Widget.Events.PLAY, () => setIsPlaying(true));
    widgetRef.current.bind(window.SC.Widget.Events.PAUSE, () => setIsPlaying(false));
    widgetRef.current.bind(window.SC.Widget.Events.FINISH, () => setIsPlaying(false));
    widgetRef.current.bind(window.SC.Widget.Events.ERROR, () => {
      console.error("No se pudo cargar el himno desde SoundCloud.");
      setPlayerReady(false);
    });
  };

  // Carga el script de la API de SoundCloud una sola vez
  useEffect(() => {
    if (window.SC && window.SC.Widget) {
      createWidget();
      return;
    }

    if (!document.getElementById("soundcloud-widget-api")) {
      const tag = document.createElement("script");
      tag.id = "soundcloud-widget-api";
      tag.src = "https://w.soundcloud.com/player/api.js";
      tag.onload = () => createWidget();
      document.body.appendChild(tag);
    } else {
      // El script ya se está cargando (p. ej. montado por otro componente); esperamos a que esté listo
      const esperar = setInterval(() => {
        if (window.SC && window.SC.Widget) {
          clearInterval(esperar);
          createWidget();
        }
      }, 200);
      return () => clearInterval(esperar);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleHimno = () => {
    if (!playerReady || !widgetRef.current) {
      console.warn("El reproductor todavía no está listo. Intenta de nuevo en un segundo.");
      return;
    }
    if (isPlaying) {
      widgetRef.current.pause();
    } else {
      widgetRef.current.play();
    }
  };

  return (
    <section data-cy="nosotros-section" className="relative min-h-screen bg-slate-100/80 text-slate-900 py-32 px-6 overflow-hidden font-sans">

      {/* Contenedor oculto donde vive el reproductor real de SoundCloud (solo audio) */}
      <iframe
        id={iframeIdRef.current}
        title="Himno Mariscal Castilla"
        src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(
          HIMNO_SOUNDCLOUD_URL
        )}&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false`}
        style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", border: "none" }}
        allow="autoplay"
      />

      {/* Fondo fluido original */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-slate-300/40 rounded-full blur-[140px] pointer-events-none -translate-x-1/4 translate-y-1/4" />

      <div className="max-w-6xl mx-auto relative z-10">

        {/* ENCABEZADO INTEGRADO */}
        <motion.div
          className="bg-white/70 backdrop-blur-md p-8 md:p-14 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white/80 mb-16"
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Nuestra Trayectoria
          </div>

          <h1 data-cy="nosotros-title" className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 leading-none uppercase mb-6">
            Nuestra <span className="text-primary tracking-normal font-medium lowercase italic">historia.</span>
          </h1>

          <p data-cy="nosotros-intro" className="text-slate-500 text-sm md:text-base font-normal leading-relaxed max-w-4xl">
            La Institución Educativa Mariscal Castilla se mantiene activa desde la década de 1970,
            consolidándose como un referente educativo en la región Junín gracias a su destacada
            participación en evaluaciones nacionales del Ministerio de Educación y actividades comunitarias.
          </p>
        </motion.div>

        {/* MISIÓN Y VISIÓN */}
        <div data-cy="mision-vision-section" className="grid md:grid-cols-2 gap-8 mb-16">
          <motion.div
            data-cy="mision-card"
            className="bg-white/70 backdrop-blur-md p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white/80"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4">
              🎯 Misión
            </div>
            <h2 data-cy="mision-title" className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 mb-3">
              Formación integral con excelencia
            </h2>
            <p data-cy="mision-text" className="text-slate-500 text-xs md:text-sm leading-relaxed">
              Formar integralmente a nuestros estudiantes bajo los principios de excelencia académica,
              disciplina, liderazgo e identidad cultural, brindando una educación de calidad basada en el
              Currículo Nacional, que los prepare para enfrentar con éxito los retos de la educación
              superior y de la vida en sociedad.
            </p>
          </motion.div>

          <motion.div
            data-cy="vision-card"
            className="bg-white/70 backdrop-blur-md p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white/80"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4">
              🔭 Visión
            </div>
            <h2 data-cy="vision-title" className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 mb-3">
              Referente educativo regional
            </h2>
            <p data-cy="vision-text" className="text-slate-500 text-xs md:text-sm leading-relaxed">
              Ser una institución educativa líder en la región Junín, reconocida por la excelencia
              académica, la formación en valores y el compromiso con la innovación pedagógica, formando
              ciudadanos íntegros, competitivos y comprometidos con el desarrollo de su comunidad y del país.
            </p>
          </motion.div>
        </div>

        {/* CONTENEDOR ASIMÉTRICO */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">

          {/* BLOQUE 1: Gestión */}
          <motion.div
            className="lg:col-span-7 bg-white/70 backdrop-blur-md p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white/80 flex flex-col justify-between"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 mb-3">Liderazgo Institucional</h2>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                Nuestra gestión directiva trabaja de la mano con las directrices oficiales para garantizar
                estándares óptimos de aprendizaje, civismo y bienestar para toda la comunidad castillista del distrito de El Tambo.
              </p>
            </div>

            <div data-cy="admin-data-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md hover:shadow-slate-200/40">
                <p className="text-[10px] font-bold text-primary uppercase tracking-wide mb-1">Directora</p>
                <p data-cy="director-name" className="font-extrabold text-slate-800 text-xs md:text-sm">María Esther Márquez Rondán</p>
              </div>
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md hover:shadow-slate-200/40">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">UGEL Jurisdicción</p>
                <p data-cy="ugel-name" className="font-extrabold text-slate-800 text-xs md:text-sm">UGEL Huancayo</p>
              </div>
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md hover:shadow-slate-200/40">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Distrito</p>
                <p data-cy="district-name" className="font-extrabold text-slate-800 text-xs md:text-sm">El Tambo</p>
              </div>
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md hover:shadow-slate-200/40">
                <p className="text-[10px] font-bold text-primary uppercase tracking-wide mb-1">Región</p>
                <p data-cy="region-name" className="font-extrabold text-slate-800 text-xs md:text-sm">Junín - Perú</p>
              </div>
            </div>
          </motion.div>

          {/* BLOQUE 2: Himno */}
          <motion.div
            className="lg:col-span-5 bg-slate-900 text-white p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-slate-900/30 relative flex flex-col justify-between overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/15 rounded-full blur-2xl pointer-events-none" />

            <div>
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white mb-3">Nuestro Himno</h2>
              <p className="text-slate-400 font-normal text-xs leading-relaxed mb-6">
                Símbolo de orgullo que unifica las voces de alumnos y exalumnos en cada acto cívico.
              </p>

              <div className="space-y-3 bg-slate-950/50 p-4 rounded-2xl border border-white/[0.04] mb-6">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-wider text-amber-400 font-bold mb-0.5">Letra</span>
                  <span data-cy="himno-letra" className="text-xs md:text-sm font-semibold text-white">Isaí Obed Púñez Robles</span>
                </div>
                <div className="w-full h-[1px] bg-white/[0.04]" />
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-wider text-amber-400 font-bold mb-0.5">Música</span>
                  <span data-cy="himno-musica" className="text-xs md:text-sm font-semibold text-white">Inti Leonardo Púñez Vallejo</span>
                </div>
              </div>
            </div>

            <div data-cy="himno-player" className="bg-white text-slate-950 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-lg shadow-slate-950/40">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl text-white font-bold flex items-center justify-center shadow-md transition-colors ${isPlaying ? "bg-primary" : "bg-secondary"}`}>
                  <span className="text-sm">{isPlaying ? "❚❚" : "▶"}</span>
                </div>
                <div>
                  <p className="text-xs font-black tracking-tight line-clamp-1">Himno Mariscal Castilla</p>
                  <p className="text-[9px] text-slate-400 uppercase font-medium tracking-wide mt-0.5">
                    {isPlaying ? "Reproduciendo..." : "Audio Oficial de la I.E."}
                  </p>
                </div>
              </div>
              <motion.button
                data-cy="himno-play-btn"
                onClick={toggleHimno}
                disabled={!playerReady}
                className="bg-slate-900 hover:bg-primary active:scale-[0.98] text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: playerReady ? 1.03 : 1 }}
                whileTap={{ scale: playerReady ? 0.97 : 1 }}
              >
                {isPlaying ? "Pausar" : "Oír"}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* PIE */}
        <motion.div className="mt-24 text-center" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <div data-cy="badge-tradicion" className="inline-block text-slate-400 font-mono text-[10px] uppercase tracking-[0.2em] mb-4">
            Tradición Castillista • Desde la década de 1970
          </div>
          <p data-cy="lema-institucional" className="max-w-xl mx-auto text-slate-500 text-base md:text-lg font-medium italic tracking-tight">
            "Formando los líderes del mañana con valores castillistas."
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Nosotros;