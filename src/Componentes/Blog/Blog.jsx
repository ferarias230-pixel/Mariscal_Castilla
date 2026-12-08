import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { publicacionesAPI, comentariosAPI, urlImagenCompleta } from "../../api";

// Imagen de respaldo cuando la URL original falla
const IMG_FALLBACK =
  "https://placehold.co/800x600/1e293b/ffffff?text=Imagen+no+disponible";

const categoriasDisponibles = [
  "Todos",
  "Comunicados Oficiales",
  "Logros Académicos",
  "Cultura y Deporte",
  "Bienestar Estudiantil"
];

const articulosCastillistas = [
  {
    id: 1,
    titulo: "¡Orgullo Regional! Alumnos del Mariscal Castilla destacan en los Juegos Escolares",
    categoria: "Cultura y Deporte",
    tiempo: "Mayo, 2026",
    imagen: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80",
    extracto: "Nuestra selección logró el primer lugar en la etapa provincial de Huancayo. Felicitamos a nuestros atletas y entrenadores por dejar en alto el nombre de nuestra institución en la región Junín."
  },
  {
    id: 2,
    titulo: "Tradición y Elegancia: Nuestra Banda de Músicos se prepara para los Desfiles Cívicos",
    categoria: "Música y Arte",
    tiempo: "Mayo, 2026",
    imagen: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&q=80",
    extracto: "Conoce cómo se preparan nuestros estudiantes para las próximas festividades cívicas. Entrevistamos al director de la banda sobre el orgullo de vestir los colores del plantel."
  },
  {
    id: 3,
    titulo: "Consejos para Padres: ¿Cómo apoyar a tus hijos durante las Evaluaciones Nacionales?",
    categoria: "Bienestar Estudiantil",
    tiempo: "Abril, 2026",
    imagen: "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80",
    extracto: "El MINEDU aplicará pronto las evaluaciones de logros de aprendizaje. Compartimos 5 recomendaciones prácticas desde el área de Tutoría (TOE) para manejar el estrés académico."
  },
  {
    id: 4,
    titulo: "Rumbo al Éxito: Charlas de Orientación Vocacional para 5to de Secundaria",
    categoria: "Logros Académicos",
    tiempo: "Abril, 2026",
    imagen: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80",
    extracto: "En coordinación con universidades de la región Junín, iniciamos el ciclo de ferias vocacionales para orientar el futuro profesional de los egresados de nuestras 91 secciones."
  }
];

const slugify = (texto) =>
  texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

const Blog = () => {
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");

  const articulosFiltrados = categoriaActiva === "Todos"
    ? articulosCastillistas
    : articulosCastillistas.filter(post => post.categoria === categoriaActiva);

  // Publicaciones reales guardadas en la tabla `publicaciones` de la BD
  // (antes se mostraban en el Inicio, ahora viven aquí, en Prensa & Blog)
  const [posts, setPosts] = useState([]);
  const [cargandoPosts, setCargandoPosts] = useState(true);

  useEffect(() => {
    publicacionesAPI
      .list()
      .then((data) => setPosts(data))
      .catch((err) => console.error("No se pudieron cargar las publicaciones:", err))
      .finally(() => setCargandoPosts(false));
  }, []);

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = IMG_FALLBACK;
  };

  // Cuadro de comentarios simplificado (nombre, correo, mensaje) vinculado
  // a la tabla `comentarios` de la base de datos.
  const [comentarios, setComentarios] = useState([]);
  const [cargandoComentarios, setCargandoComentarios] = useState(true);
  const [formComentario, setFormComentario] = useState({ nombre: "", correo: "", mensaje: "", id_publicacion: "" });
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [estadoComentario, setEstadoComentario] = useState(null); // { tipo: "ok"|"error", texto }

  const cargarComentarios = () => {
    setCargandoComentarios(true);
    comentariosAPI
      .list()
      .then((data) => setComentarios(Array.isArray(data) ? data : []))
      .catch((err) => console.error("No se pudieron cargar los comentarios:", err))
      .finally(() => setCargandoComentarios(false));
  };

  useEffect(() => {
    cargarComentarios();
  }, []);

  const handleComentarioChange = (e) => {
    setFormComentario((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleComentarioSubmit = async (e) => {
    e.preventDefault();
    setEstadoComentario(null);

    if (!formComentario.nombre.trim() || !formComentario.correo.trim() || !formComentario.mensaje.trim()) {
      setEstadoComentario({ tipo: "error", texto: "Completa tu nombre, correo y mensaje." });
      return;
    }

    setEnviandoComentario(true);
    try {
      await comentariosAPI.create({
        ...formComentario,
        id_publicacion: formComentario.id_publicacion || null,
      });
      setFormComentario({ nombre: "", correo: "", mensaje: "", id_publicacion: "" });
      setEstadoComentario({ tipo: "ok", texto: "¡Gracias! Tu comentario fue publicado." });
      cargarComentarios();
    } catch (err) {
      console.error("No se pudo enviar el comentario:", err);
      setEstadoComentario({ tipo: "error", texto: "No se pudo enviar tu comentario. Intenta nuevamente." });
    } finally {
      setEnviandoComentario(false);
    }
  };

  return (
    <section data-cy="blog-section" className="min-h-screen bg-white text-slate-900 pb-0 overflow-hidden font-sans">
      
      {/* 🔴 HERO ASIMÉTRICO EDITORIAL */}
      <div className="border-b border-slate-200 relative pt-36 pb-20 px-6 md:px-12 bg-slate-50">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px)] bg-[size:40px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          <div className="lg:col-span-7">
            <span className="text-primary font-mono text-xs uppercase tracking-[0.3em] font-black block mb-3">
              [ Bitácora e Información Escolar ]
            </span>
            <h1 data-cy="blog-title" className="text-4xl sm:text-5xl md:text-7xl font-black text-slate-900 leading-[0.95] tracking-tight uppercase">
              Espacio de <br /><span className="text-primary">Noticias.</span>
            </h1>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-slate-500 text-sm md:text-base font-light border-l-2 border-slate-900 pl-6 leading-relaxed">
              Bienvenidos a nuestra bitácora oficial. Aquí compartimos los logros de nuestros estudiantes, eventos importantes, comunicados de la dirección y artículos de interés para toda la comunidad de El Tambo y Huancayo.
            </p>
          </div>
        </div>
      </div>

      {/* 🔴 CONTROL DE FILTROS ESTRUCTURADO */}
      <div className="border-b border-slate-200 sticky top-0 bg-white/90 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div data-cy="category-filters" className="flex overflow-x-auto no-scrollbar gap-1 py-4">
            {categoriasDisponibles.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                data-cy={`category-filter-${slugify(cat)}`}
                className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all whitespace-nowrap border-none rounded-full cursor-pointer ${
                  categoriaActiva === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 🔴 GRID DE ARTÍCULOS VANGUARDISTA */}
      <div data-cy="articles-grid" className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {articulosFiltrados.map((post, index) => {
          const isFeatured = index === 0 && categoriaActiva === "Todos";
          const layoutSpan = isFeatured
            ? "lg:col-span-12 grid lg:grid-cols-12 gap-8 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-6 shadow-sm hover:shadow-lg transition-shadow"
            : "lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm hover:shadow-lg transition-all duration-300";

          return (
            <motion.article
              key={post.id}
              data-cy={`article-card-${post.id}`}
              className={`group flex flex-col justify-between ${layoutSpan}`}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              layout
            >
              <div className={`${isFeatured ? "lg:col-span-7" : "w-full"}`}>
                <div className="relative overflow-hidden bg-slate-100 rounded-xl mb-6 aspect-[16/10]">
                  <img 
                    src={post.imagen} 
                    alt={post.titulo}
                    className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-700 group-hover:scale-102"
                  />
                  <div data-cy={`article-category-${post.id}`} className="absolute bottom-0 left-0 bg-slate-900 text-white px-4 py-2 text-[9px] font-mono uppercase tracking-widest">
                    {post.categoria}
                  </div>
                </div>
              </div>

              <div className={`flex flex-col justify-between px-1 ${isFeatured ? "lg:col-span-5 py-2" : "w-full"}`}>
                <div>
                  <div className="flex items-center gap-4 text-slate-400 text-[10px] font-mono uppercase tracking-widest mb-3">
                    <span>INDEX // 0{post.id}</span>
                    <span>•</span>
                    <span>{post.tiempo}</span>
                  </div>
                  
                  <h3 data-cy={`article-title-${post.id}`} className="text-xl md:text-2xl font-black text-slate-900 tracking-tight mb-4 group-hover:text-primary transition-colors leading-tight">
                    {post.titulo}
                  </h3>
                  
                  <p className="text-slate-500 text-xs md:text-sm font-light leading-relaxed mb-6">
                    {post.extracto}
                  </p>
                </div>

                <Link 
                  to={`/blog/${post.id}`}
                  data-cy={`article-link-${post.id}`}
                  className="inline-flex items-center gap-3 text-primary font-mono font-bold text-xs uppercase tracking-widest group-hover:translate-x-2 transition-transform self-start"
                >
                  [ Leer reporte completo ] <span className="text-slate-900">→</span>
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* 🔴 PUBLICACIONES REALES DESDE LA BASE DE DATOS (parte inferior) */}
      <div data-cy="publicaciones-bd-section" className="border-t-2 border-slate-900 bg-slate-50 px-6 md:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <span className="text-primary font-mono text-xs uppercase tracking-[0.3em] font-black block mb-3">
            [ Comunicados Registrados ]
          </span>
          <h3 data-cy="publicaciones-title" className="text-2xl md:text-4xl font-black text-slate-900 uppercase tracking-tight mb-8">
            Últimas Publicaciones
          </h3>

          {cargandoPosts && (
            <p className="text-slate-500 text-sm">Cargando publicaciones...</p>
          )}

          {!cargandoPosts && posts.length === 0 && (
            <p className="text-slate-500 text-sm">Aún no hay publicaciones registradas.</p>
          )}

          <div data-cy="publicaciones-bd-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div
                key={post.id}
                data-cy={`publicacion-bd-${post.id}`}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5"
              >
                {post.imagen_url && (
                  <img
                    src={urlImagenCompleta(post.imagen_url)}
                    alt={post.titulo}
                    className="w-full h-40 object-cover rounded-xl mb-3"
                    onError={handleImgError}
                  />
                )}
                <h4 className="font-bold text-slate-900">{post.titulo}</h4>
                <p className="text-sm text-slate-500 mt-2 line-clamp-3">{post.contenido}</p>
                {post.fecha_publicacion && (
                  <p className="text-[11px] text-slate-400 mt-3 uppercase tracking-wide">
                    {new Date(post.fecha_publicacion).toLocaleDateString("es-PE")}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* 🔴 CUADRO DE COMENTARIOS SIMPLIFICADO (nombre, correo, mensaje) */}
          <div data-cy="comentarios-section" className="mt-16 pt-10 border-t border-slate-200">
            <span className="text-primary font-mono text-xs uppercase tracking-[0.3em] font-black block mb-3">
              [ Participa ]
            </span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight mb-6">
              Deja tu comentario
            </h3>

            <form
              data-cy="comentario-form"
              onSubmit={handleComentarioSubmit}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-4 mb-10"
            >
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  data-cy="comentario-nombre"
                  required
                  value={formComentario.nombre}
                  onChange={handleComentarioChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Correo
                </label>
                <input
                  type="email"
                  name="correo"
                  data-cy="comentario-correo"
                  required
                  value={formComentario.correo}
                  onChange={handleComentarioChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Publicación que quiero comentar
                </label>
                <select
                  name="id_publicacion"
                  data-cy="comentario-publicacion"
                  value={formComentario.id_publicacion}
                  onChange={handleComentarioChange}
                  disabled={cargandoPosts || posts.length === 0}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-primary focus:bg-white transition-colors disabled:opacity-50"
                >
                  <option value="">Comentario general (sin publicación específica)</option>
                  {posts.map((post) => (
                    <option key={post.id} value={post.id}>
                      {post.titulo}
                    </option>
                  ))}
                </select>
                {!cargandoPosts && posts.length === 0 && (
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Aún no hay publicaciones registradas para comentar.
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Mensaje
                </label>
                <textarea
                  name="mensaje"
                  data-cy="comentario-mensaje"
                  required
                  rows={3}
                  value={formComentario.mensaje}
                  onChange={handleComentarioChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-primary focus:bg-white resize-none transition-colors"
                />
              </div>

              {estadoComentario && (
                <p
                  data-cy="comentario-estado"
                  className={`md:col-span-2 text-xs font-semibold rounded-lg px-3 py-2 ${
                    estadoComentario.tipo === "ok"
                      ? "text-emerald-600 bg-emerald-50 border border-emerald-100"
                      : "text-primary bg-red-50 border border-red-100"
                  }`}
                >
                  {estadoComentario.texto}
                </p>
              )}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  data-cy="comentario-submit"
                  disabled={enviandoComentario}
                  className="bg-slate-900 hover:bg-primary text-white font-bold text-xs uppercase tracking-wide px-6 py-3 rounded-xl transition-all border-none cursor-pointer disabled:opacity-50"
                >
                  {enviandoComentario ? "Enviando..." : "Publicar comentario"}
                </button>
              </div>
            </form>

            {cargandoComentarios && (
              <p className="text-slate-500 text-sm">Cargando comentarios...</p>
            )}

            {!cargandoComentarios && comentarios.length === 0 && (
              <p className="text-slate-500 text-sm">Sé el primero en comentar.</p>
            )}

            <div data-cy="comentarios-lista" className="space-y-4">
              {comentarios.map((c) => (
                <div
                  key={c.id}
                  data-cy={`comentario-${c.id}`}
                  className="bg-white border border-slate-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-slate-900">{c.nombre}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                      {c.fecha ? new Date(c.fecha).toLocaleDateString("es-PE") : ""}
                    </span>
                  </div>
                  {c.publicacion_titulo && (
                    <span className="inline-block text-[10px] font-bold text-primary bg-red-50 border border-red-100 rounded-full px-2.5 py-0.5 mb-2 uppercase tracking-wide">
                      Sobre: {c.publicacion_titulo}
                    </span>
                  )}
                  <p className="text-sm text-slate-600">{c.contenido}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Blog;