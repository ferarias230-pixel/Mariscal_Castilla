import React from 'react';
import { Link } from 'react-router-dom';

const cursosFooter = [
  { curso: "Bachillerato & Rigor Académico", label: "Bachillerato & Rigor Académico" },
  { curso: "Inmersión Bilingüe Global", label: "Certificaciones Cambridge" },
  { curso: "Tecnología, Código & STEM", label: "Innovación & Ciencias STEM" },
  { curso: "Liderazgo, Deporte & Disciplina", label: "Alta Competencia y Liderazgo" },
  { curso: "Convenios Universitarios", label: "Convenios de Admisión Directa" },
];

const slugify = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

const Footer = () => {
  return (
    <footer data-cy="footer" className="bg-slate-950 text-slate-400 mt-0 border-t border-slate-900 font-sans tracking-wide">

      {/* SECCIÓN PRINCIPAL: Layout de Alta Costura */}
      <div className="max-w-7xl mx-auto px-6 py-14 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-24">

          {/* BLOQUE DE MARCA (4 Columnas) */}
          <div className="lg:col-span-4 space-y-6 text-center sm:text-left">
            <h1 className="text-2xl font-serif font-light tracking-widest text-white uppercase">
              M. Castilla <span className="text-primary font-bold font-sans">.</span>
            </h1>
            <p className="text-xs leading-relaxed font-light text-slate-500 max-w-sm mx-auto sm:mx-0">
              Una herencia de excelencia disciplinaria y rigor científico. Como institución educativa privada, preparamos a la próxima generación de líderes globales con una visión bilingüe e integradora.
            </p>

            {/* Redes Sociales Integradas de forma Minimalista */}
            <div data-cy="footer-social-links" className="flex justify-center sm:justify-start gap-6 pt-4 border-t border-slate-900 max-w-xs mx-auto sm:mx-0">
              <a href="https://www.facebook.com/iepmariscalcastillaoficial/?locale=es_LA" target="_blank" rel="noopener noreferrer" data-cy="social-facebook" className="p-2 -m-2 text-slate-600 hover:text-primary transition-colors duration-300" aria-label="Facebook">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/popular/mariscal-castilla-huancayo/" target="_blank" rel="noopener noreferrer" data-cy="social-instagram" className="p-2 -m-2 text-slate-600 hover:text-amber-500 transition-colors duration-300" aria-label="Instagram">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="https://www.youtube.com/@EscuelaMariscalCastilla" target="_blank" rel="noopener noreferrer" data-cy="social-youtube" className="p-2 -m-2 text-slate-600 hover:text-primary transition-colors duration-300" aria-label="YouTube">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* BLOQUE DE ENLACES (8 Columnas Distribuidas) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8 text-center sm:text-left">

            {/* Enlaces Rápidos */}
            <div className="space-y-4">
              <h2 className="text-white font-medium text-[11px] uppercase tracking-[0.2em]">
                Institucional
              </h2>
              <ul data-cy="footer-sections" className="space-y-2.5 text-xs font-light text-slate-400">
                <li><Link to="/" data-cy="footer-link-inicio" className="hover:text-amber-500 transition-colors">Inicio</Link></li>
                <li><Link to="/nosotros" data-cy="footer-link-nosotros" className="hover:text-amber-500 transition-colors">Propuesta Educativa</Link></li>
                <li><Link to="/servicios" data-cy="footer-link-servicios" className="hover:text-amber-500 transition-colors">Plan Curricular</Link></li>
                <li><Link to="/blog" data-cy="footer-link-blog" className="hover:text-amber-500 transition-colors">Boletín Oficial</Link></li>
                <li><Link to="/contactanos" data-cy="footer-link-contacto" className="text-primary hover:text-red-400 transition-colors font-normal">Admisiones 2026</Link></li>
              </ul>
            </div>

            {/* Áreas curriculares */}
            <div className="space-y-4">
              <h2 className="text-white font-medium text-[11px] uppercase tracking-[0.2em]">
                Programas
              </h2>
              <ul data-cy="footer-cursos" className="space-y-2.5 text-xs font-light text-slate-400">
                {cursosFooter.map(({ curso, label }) => (
                  <li key={curso}>
                    <Link
                      to="/servicios"
                      state={{ curso }}
                      data-cy={`footer-curso-link-${slugify(curso)}`}
                      className="hover:text-amber-500 transition-colors block"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contacto directo */}
            <div className="space-y-4">
              <h2 className="text-white font-medium text-[11px] uppercase tracking-[0.2em]">
                Contacto
              </h2>
              <div className="space-y-3 text-xs font-light">
                <p data-cy="footer-phone" className="text-slate-300">
                  <span className="block text-[10px] text-slate-600 font-mono uppercase tracking-wider mb-0.5">Central telefónica</span>
                  <a href="tel:+51064252531" className="hover:text-amber-500 transition-colors">(064) 252531</a>
                </p>
                <p data-cy="footer-email" className="text-slate-300 break-all">
                  <span className="block text-[10px] text-slate-600 font-mono uppercase tracking-wider mb-0.5">Dirección de admisiones</span>
                  <a href="mailto:admisiones@mariscalcastilla.edu.pe" className="hover:text-amber-500 transition-colors">admisiones@mariscalcastilla.edu.pe</a>
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* SEDES (Líneas arquitectónicas ultra finas) */}
        <div className="mt-16 sm:mt-20 pt-8 border-t border-slate-900/60 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 text-[11px] font-light text-slate-500 text-center sm:text-left">
          <div data-cy="footer-address-principal" className="space-y-1">
            <span className="text-xs text-slate-400 font-medium block">Campus Principal Académico</span>
            <p>Calle Arequipa cuadra 9 S/N, El Tambo, Huancayo, Junín.</p>
          </div>
          <div data-cy="footer-address-alterna" className="space-y-1">
            <span className="text-xs text-slate-400 font-medium block">Complejo Deportivo & Ciencias</span>
            <p>La Victoria 295, Huancayo 12004, Región Junín, Perú.</p>
          </div>
        </div>

        {/* COPYRIGHT / CRÉDITOS */}
        <div data-cy="footer-copyright" className="mt-10 sm:mt-12 text-center text-[9px] font-mono tracking-[0.25em] sm:tracking-[0.3em] uppercase text-slate-600 px-2">
          © 2026 Colegio Privado Mariscal Castilla. todos los derechos reservados.
        </div>

      </div>
    </footer>
  );
};

export default Footer;