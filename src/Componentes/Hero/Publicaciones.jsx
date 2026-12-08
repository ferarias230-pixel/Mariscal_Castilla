import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Importación de las imágenes locales desde src/assets/
import imgBachillerato from "../../assets/bachillerato.png";
import imgBilingue from "../../assets/Bilingüe.png";
import imgTecnologia from "../../assets/Tecnología.png";
import imgLiderazgo from "../../assets/Liderazgo.png";

// Imagen de respaldo cuando la URL original falla
const IMG_FALLBACK =
  "https://placehold.co/800x600/1e293b/ffffff?text=Imagen+no+disponible";

const pilaresEducativos = [
  {
    titulo: "Bachillerato & Rigor Académico",
    descripcion: "Preparación científica y humanista de nivel internacional enfocada en el ingreso directo a las mejores universidades.",
    contenidoLargo: "Nuestra propuesta académica para secundaria equilibra una sólida malla preuniversitaria con metodologías de indagación científica. Fomentamos el pensamiento crítico, la investigación autónoma y la resolución de problemas complejos, asegurando que nuestros egresados lideren en los exámenes de admisión más exigentes del país y del extranjero.",
    img: imgBachillerato,
    tag: "Excelencia Científica"
  },
  {
    titulo: "Inmersión Bilingüe Global",
    descripcion: "Programa intensivo de inglés avanzado orientado a certificaciones internacionales y competencias globales.",
    contenidoLargo: "Preparamos a nuestros estudiantes para destacar en un entorno global mediante el dominio del idioma inglés. Nuestra metodología incluye preparación especializada para exámenes internacionales (Cambridge), debates en inglés, traducción técnica y proyectos multidisciplinarios que garantizan una fluidez tanto académica como social.",
    img: imgBilingue,
    tag: "Certificación Cambridge"
  },
  {
    titulo: "Tecnología, Código & STEM",
    descripcion: "Iniciación científica aplicada mediante laboratorios de robótica, programación y pensamiento lógico digital.",
    contenidoLargo: "En la era de la inteligencia artificial, nuestros estudiantes no solo consumen tecnología, la crean. A través del enfoque STEM (Ciencia, Tecnología, Ingeniería y Matemáticas), exploran lenguajes de programación, robótica aplicada y diseño 3D, potenciando habilidades analíticas indispensables para el futuro profesional.",
    img: imgTecnologia,
    tag: "Innovación STEM"
  },
  {
    titulo: "Liderazgo, Deporte & Disciplina",
    descripcion: "Desarrollo del carácter a través de la alta competencia deportiva, las artes y la formación cívica.",
    contenidoLargo: "Creemos firmemente que el liderazgo se forja fuera del aula. Promovemos la constancia y el trabajo en equipo a través de nuestras selecciones deportivas de alta competencia, talleres de artes escénicas y oratoria. Formamos ciudadanos disciplinados, éticos y con una profunda vocación de servicio social.",
    img: imgLiderazgo,
    tag: "Carácter y Civismo"
  },
];

const Publicaciones = () => {
  const [activoIdx, setActivoIdx] = useState(0);
  const [modalSeleccionado, setModalSeleccionado] = useState(null);

  // Manejador reutilizable para reemplazar imágenes rotas por un placeholder
  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = IMG_FALLBACK;
  };

  const pilarActivo = pilaresEducativos[activoIdx];

  return (
    <section data-cy="publicaciones-section" className="pub-section">
      <div className="pub-container">

        {/* 1. CABECERA EDITORIAL */}
        <div className="pub-header">
          <div className="pub-header-main">
            <div className="flex items-center gap-2 mb-3">
              <span className="pub-badge-line"></span>
              <span className="pub-badge-text">
                Estándares Educativos Internacionales
              </span>
            </div>
            <h2 data-cy="publicaciones-title" className="pub-title">
              Propuesta Académica de <span className="text-primary italic font-semibold">Secundaria Privada</span>
            </h2>
            <p className="pub-subtitle">
              Diseñado exclusivamente para el nivel de educación secundaria, nuestro modelo integra exigencia científica, inmersión lingüística avanzada y una estructura que encamina al estudiante directamente hacia la vida universitaria nacional e internacional.
            </p>
          </div>

          <div data-cy="publicaciones-ubicacion" className="pub-campus-card">
            <p className="pub-campus-tag">Campus Institucional</p>
            <p className="pub-campus-title">Distrito de El Tambo</p>
            <p className="pub-campus-location">Huancayo, Región Junín 🇵🇪</p>
          </div>
        </div>

        {/* 2. CONSOLA ACADÉMICA INTERACTIVA */}
        <div className="pub-main-grid">

          {/* LADO IZQUIERDO: Selector de Pilares Curriculares */}
          <div className="pub-col-left">
            <div className="space-y-3" data-cy="pilares-grid">
              {pilaresEducativos.map((pilar, index) => {
                const isSelected = activoIdx === index;
                return (
                  <div
                    key={index}
                    data-cy={`pilar-card-${index}`}
                    onClick={() => setActivoIdx(index)}
                    className={`pub-pilar-card ${isSelected ? 'pub-pilar-card-active' : ''}`}
                  >
                    {isSelected && <div className="pub-pilar-active-indicator" />}

                    <div className="flex justify-between items-start mb-2">
                      <span className={`pub-pilar-tag ${isSelected ? 'pub-pilar-tag-active' : ''}`}>
                        Pilar 0{index + 1} • {pilar.tag}
                      </span>
                      {isSelected && <span className="text-amber-500 text-xs">✦</span>}
                    </div>

                    <h3 data-cy={`pilar-titulo-${index}`} className={`pub-pilar-title ${isSelected ? 'pub-pilar-title-active' : ''}`}>
                      {pilar.titulo}
                    </h3>

                    <p className={`pub-pilar-desc ${isSelected ? 'pub-pilar-desc-active' : ''}`}>
                      {pilar.descripcion}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Frase Destacada Integrada */}
            <div data-cy="publicaciones-frase-destacada" className="pub-mision-card">
              <span className="pub-mision-tag">Misión Institucional</span>
              <p className="pub-mision-text">
                "Formando los líderes del mañana con sólidos principios y excelencia científica."
              </p>
            </div>
          </div>

          {/* LADO DERECHO: Visualizador Dinámico */}
          <div className="pub-col-right">
            <AnimatePresence mode="wait">
              <motion.div
                key={activoIdx}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.3 }}
                className="pub-viewer-card"
              >
                <div className="pub-viewer-img-container">
                  <img
                    src={pilarActivo.img}
                    alt={pilarActivo.titulo}
                    className="pub-viewer-img"
                    onError={handleImgError}
                  />
                  <div className="pub-viewer-overlay" />

                  <div className="pub-viewer-badge-wrapper">
                    <span data-cy={`pilar-tag-${activoIdx}`} className="pub-viewer-badge">
                      {pilarActivo.tag}
                    </span>
                  </div>
                </div>

                <div className="pub-viewer-body">
                  <div>
                    <h3 className="pub-viewer-title">
                      {pilarActivo.titulo}
                    </h3>
                    <p className="pub-viewer-desc">
                      {pilarActivo.contenidoLargo}
                    </p>
                  </div>

                  <div className="pub-viewer-footer">
                    <span className="pub-viewer-footer-text">Nivel Secundaria Regular • Plan de Estudios 2026</span>

                    <button
                      onClick={() => setModalSeleccionado(pilarActivo)}
                      className="pub-viewer-btn"
                    >
                      <span>Ver Plan Curricular Detallado</span>
                      <span>⟶</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* 3. MODAL DE DETALLE ACADÉMICO */}
      <AnimatePresence>
        {modalSeleccionado && (
          <div
            data-cy="pilar-modal"
            className="pub-modal-overlay"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
            }}
          >
            <motion.div
              data-cy="pilar-modal-backdrop"
              className="pub-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalSeleccionado(null)}
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(15, 23, 42, 0.7)",
                backdropFilter: "blur(4px)",
              }}
            />

            <motion.div
              className="pub-modal-card"
              initial={{ y: 30, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              style={{
                position: "relative",
                zIndex: 1001,
                width: "100%",
                maxWidth: "640px",
                maxHeight: "85vh",
                overflowY: "auto",
                backgroundColor: "#ffffff",
                borderRadius: "20px",
                boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
              }}
            >
              <button
                onClick={() => setModalSeleccionado(null)}
                data-cy="pilar-modal-close-btn"
                aria-label="Cerrar detalles"
                style={{
                  position: "absolute",
                  top: "16px",
                  right: "16px",
                  zIndex: 1002,
                  width: "40px",
                  height: "40px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(15, 23, 42, 0.55)",
                  backdropFilter: "blur(4px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "none",
                  cursor: "pointer",
                  transition: "background-color 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.85)")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.55)")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <img
                src={modalSeleccionado.img}
                alt={modalSeleccionado.titulo}
                className="pub-modal-img"
                onError={handleImgError}
                style={{
                  width: "100%",
                  height: "260px",
                  objectFit: "cover",
                  display: "block",
                  borderTopLeftRadius: "20px",
                  borderTopRightRadius: "20px",
                }}
              />

              <div
                className="pub-modal-body"
                style={{ padding: "28px 32px 32px" }}
              >
                <span
                  data-cy="pilar-modal-tag"
                  className="pub-modal-tag"
                  style={{
                    display: "inline-block",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    color: "#b91c1c",
                    backgroundColor: "#fef2f2",
                    padding: "4px 12px",
                    borderRadius: "9999px",
                    marginBottom: "12px",
                  }}
                >
                  {modalSeleccionado.tag}
                </span>

                <h2
                  data-cy="pilar-modal-titulo"
                  className="pub-modal-title"
                  style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "#0f172a",
                    marginBottom: "14px",
                    lineHeight: 1.25,
                  }}
                >
                  {modalSeleccionado.titulo}
                </h2>

                <p
                  data-cy="pilar-modal-contenido"
                  className="pub-modal-desc"
                  style={{
                    fontSize: "15px",
                    lineHeight: 1.7,
                    color: "#475569",
                    marginBottom: "24px",
                  }}
                >
                  {modalSeleccionado.contenidoLargo}
                </p>

                <button
                  data-cy="pilar-modal-return-btn"
                  className="pub-modal-btn-return"
                  onClick={() => setModalSeleccionado(null)}
                  style={{
                    width: "100%",
                    padding: "13px 0",
                    borderRadius: "12px",
                    backgroundColor: "#0f172a",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "14px",
                    border: "none",
                    cursor: "pointer",
                    transition: "background-color 0.15s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1e293b")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#0f172a")}
                >
                  Cerrar Ventana Informativa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Publicaciones;