import React, { useState } from "react";
import { motion } from "framer-motion";
import { contactoAPI } from "../../api";

const Contactanos = () => {
  const [formulario, setFormulario] = useState({ nombre: "", correo: "", asunto: "", mensaje: "" });
  const [enviando, setEnviando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState(null); // "ok" | "error" | null

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleEnviar = async (e) => {
    e.preventDefault();
    setEstadoEnvio(null);
    try {
      setEnviando(true);
      await contactoAPI.send(formulario);
      setEstadoEnvio("ok");
      setFormulario({ nombre: "", correo: "", asunto: "", mensaje: "" });
    } catch (err) {
      setEstadoEnvio("error");
    } finally {
      setEnviando(false);
    }
  };
  return (
    <section 
      data-cy="contact-section" 
      className="min-h-screen w-full bg-slate-50 text-slate-900 grid grid-cols-1 lg:grid-cols-12 border-t border-slate-200 relative overflow-hidden"
    >
      {/* Columna de consultas, datos oficiales y formulario */}
      <div className="lg:col-span-7 flex flex-col p-8 md:p-16 lg:p-24 bg-white relative z-10">
        
        {/* Cabecera Tipo Manifesto */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <span className="text-primary font-mono text-xs uppercase tracking-[0.3em] font-black block mb-4">
            [ Canales de Atención Oficial ]
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase leading-[0.9] mb-8">
            Consultas y <br />
            <span className="text-primary">Trámites.</span>
          </h1>
          <p className="text-slate-500 font-light text-sm md:text-base leading-relaxed">
            Si tienes dudas sobre el proceso de matrículas, traslados, entrega de documentos u otros trámites administrativos, utiliza nuestros canales oficiales de atención.
          </p>
        </motion.div>

        <div className="mt-16 lg:mt-24 space-y-0 border-t border-slate-200/80">
          
          {/* Teléfono */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-4 py-6 border-b border-slate-200/80 items-center group transition-colors hover:bg-slate-50/70 px-3"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">01 // Teléfono</span>
            <div className="sm:col-span-3 mt-1 sm:mt-0">
              <p data-cy="contact-phone" className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-primary transition-colors">
                252531
              </p>
            </div>
          </motion.div>

          {/* Correo Electrónico */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-4 py-6 border-b border-slate-200/80 items-center group transition-colors hover:bg-slate-50/70 px-3"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">02 // Correo</span>
            <div className="sm:col-span-3 mt-1 sm:mt-0">
              <p data-cy="contact-email" className="text-lg font-bold text-slate-900 break-all tracking-tight group-hover:text-primary transition-colors">
                iemariscalcastilla@hotmail.com
              </p>
            </div>
          </motion.div>

          {/* Portal Identicole */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-4 py-6 border-b border-slate-200/80 items-center group transition-colors hover:bg-slate-50/70 px-3"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">03 // MINEDU</span>
            <div className="sm:col-span-3 mt-1 sm:mt-0">
              <a 
                href="https://identicole.minedu.gob.pe/colegio/03725990" 
                target="_blank" 
                rel="noopener noreferrer" 
                data-cy="minedu-link"
                className="text-base font-bold text-slate-900 hover:text-primary inline-flex items-center gap-2 underline decoration-red-500/30 underline-offset-4 transition-colors"
              >
                Identicole - Mariscal Castilla <span className="text-primary text-xs">↗</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Formulario de contacto -> guarda en la tabla mensajes_contacto */}
        <motion.form
          onSubmit={handleEnviar}
          data-cy="contact-form"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="contact-form mt-12 space-y-4 border border-slate-200/80 bg-white p-6 md:p-8"
        >
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
            Envíanos un mensaje
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              name="nombre"
              data-cy="contact-form-nombre"
              placeholder="Tu nombre"
              value={formulario.nombre}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none hover:border-slate-300 focus:border-primary"
            />
            <input
              type="email"
              name="correo"
              data-cy="contact-form-correo"
              placeholder="Tu correo"
              value={formulario.correo}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none hover:border-slate-300 focus:border-primary"
            />
          </div>

          <input
            type="text"
            name="asunto"
            data-cy="contact-form-asunto"
            placeholder="Asunto (opcional)"
            value={formulario.asunto}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none hover:border-slate-300 focus:border-primary"
          />

          <textarea
            name="mensaje"
            data-cy="contact-form-mensaje"
            placeholder="Escribe tu mensaje..."
            rows={4}
            value={formulario.mensaje}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none hover:border-slate-300 focus:border-primary resize-y"
          />

          <button
            type="submit"
            data-cy="contact-form-submit"
            disabled={enviando}
            className="bg-slate-900 hover:bg-primary active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border-none cursor-pointer"
          >
            {enviando ? "Enviando..." : "Enviar Mensaje"}
          </button>

          {estadoEnvio === "ok" && (
            <p data-cy="contact-form-success" className="text-xs font-bold text-emerald-600">
              ✓ Tu mensaje fue enviado correctamente. Te contactaremos pronto.
            </p>
          )}
          {estadoEnvio === "error" && (
            <p data-cy="contact-form-error" className="text-xs font-bold text-primary">
              Ocurrió un error al enviar tu mensaje. Intenta nuevamente.
            </p>
          )}
        </motion.form>

        {/* Nota técnica al pie */}
        <div className="mt-12 pt-6 border-t border-slate-200/80 text-[10px] font-mono text-slate-400 uppercase tracking-wider">
          Horario de atención general: Lunes a Viernes — 08:00 a 16:00 hrs
        </div>
      </div>

      {/* Mapa y datos de ubicación */}
      <div className="lg:col-span-5 bg-slate-950 text-white flex flex-col justify-between relative group/map">
        
        {/* Capa de Retícula sutil */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Zona superior */}
        <div className="p-8 md:p-16 relative z-10 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-primary font-extrabold mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-primary inline-block rounded-full" /> GEO-LOCALIZACIÓN INSTITUCIONAL
          </h3>
          
          <div className="space-y-6 font-sans text-sm text-slate-400">
            <div data-cy="address-principal" className="border-l-2 border-primary pl-4">
              <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Campus Central</span>
              <p className="text-white font-medium">Calle Arequipa cuadra 9 S/N, El Tambo.</p>
            </div>
            
            <div data-cy="address-alterna" className="border-l-2 border-slate-800 group-hover/map:border-red-900/60 transition-colors pl-4">
              <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Módulo Administrativo</span>
              <p className="text-slate-300 font-medium">La Victoria 295, Huancayo 12004.</p>
            </div>

            <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest pt-2">
              Distrito de El Tambo • Provincia de Huancayo • Región Junín, Perú
            </p>
          </div>
        </div>

        {/* Ventana de Mapa Arquitectónico */}
        <div className="w-full flex-grow min-h-[300px] bg-slate-900 border-t border-b border-slate-900 relative overflow-hidden">
          <iframe
            data-cy="map-iframe"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d5518.02477822358!2d-75.22065973811097!3d-12.055026713400085!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x910e963f35e2677f%3A0x277c430fecf46e76!2sInstituci%C3%ব3n%20Educativa%20Mariscal%20Castilla!5e0!3m2!1ses-419!2spe!4v1779717933821!5m2!1ses-419!2spe"
            width="100%"
            height="100%"
            style={{ border: 0, filter: "grayscale(1) invert(0.9) contrast(1.2)" }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Ubicación I.E. Mariscal Castilla"
            className="absolute inset-0 w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-500"
          ></iframe>
        </div>

        {/* Botón de Acción */}
        <div className="p-8 md:p-12 bg-slate-950 relative z-10">
          <button
            onClick={() => window.open("https://maps.app.goo.gl/ud28w3h5wf465aTQ9", "_blank")}
            data-cy="route-btn"
            className="w-full bg-primary hover:bg-primary active:scale-[0.99] text-white font-mono font-bold py-5 rounded-xl transition-all duration-200 uppercase tracking-widest text-xs flex items-center justify-center gap-3 cursor-pointer border border-white/10 shadow-lg"
          >
            <span>[ Lanzar Ruta en Navegador ]</span>
            <span className="text-sm">→</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Contactanos;