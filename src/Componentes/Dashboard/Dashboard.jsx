import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardMariscalCastilla() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const sessionData = localStorage.getItem("session");
    if (sessionData) {
      try {
        setUsuario(JSON.parse(sessionData));
      } catch (err) {
        console.error("Sesión inválida en localStorage, se limpia:", err);
        localStorage.removeItem("session");
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("session");
    navigate("/");
  };

  const niveles = [
    { nombre: 'Inicial', estudiantes: 180, docentes: 12, color: 'border-slate-200 text-slate-800' },
    { nombre: 'Primaria', estudiantes: 540, docentes: 28, color: 'border-slate-200 text-slate-800' },
    { nombre: 'Secundaria', estudiantes: 460, docentes: 24, color: 'border-red-800/20 text-primary bg-red-50/10' },
    { nombre: 'CEBA Nocturno', estudiantes: 220, docentes: 10, color: 'border-slate-200 text-slate-800' },
  ];

  const cebaPublico = [
    'Adultos que no culminaron sus estudios escolares.',
    'Jóvenes trabajadores mayores de 14 años.',
    'Madres solteras o adolescentes con horarios flexibles.',
    'Personas adultas mayores que desean aprender a leer y escribir.',
  ];

  const slugify = (texto) =>
    texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-");

  return (
    <div data-cy="dashboard-section" className="min-h-screen bg-slate-50/50 p-4 md:p-8 mt-20 font-sans antialiased text-slate-900">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 🔴 CONTROL DE MANDOS / HEADER SUPERIOR */}
        <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-xl shadow-slate-950/10 relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-red-500/10 px-3 py-1 rounded-md">
              Consola de Administración
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-3">
              Dashboard Institucional
            </h1>
            <p className="text-slate-400 text-xs mt-1.5 font-medium">
              Ecosistema Universitario • I.E.P. Mariscal Castilla
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto relative z-10">
            {usuario ? (
              <div data-cy="user-info-box" className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center font-black uppercase text-xs shadow-md shadow-red-600/20">
                    {usuario.correo?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <div className="text-left">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none">
                      Sesión Autenticada
                    </p>
                    <p data-cy="user-email" className="text-xs font-bold text-slate-200 mt-1 max-w-[160px] truncate">
                      {usuario.correo}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  data-cy="logout-btn"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-white/5 transition-all cursor-pointer border-none bg-transparent"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.3} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                  </svg>
                </button>
              </div>
            ) : (
              <div data-cy="guest-badge" className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 text-xs text-amber-500 font-bold tracking-wide uppercase">
                ⚠️ Modo Invitado
              </div>
            )}

            <div data-cy="year-badge" className="bg-primary px-4 py-3.5 rounded-xl flex items-center justify-center shadow-lg shadow-red-950/25">
              <p className="text-white text-xs font-black uppercase tracking-wider whitespace-nowrap">Periodo Académico 2026</p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
        </div>

        {/* 🔴 INDICADORES DE MATRÍCULA (GRID MÉTRICAS) */}
        <div data-cy="niveles-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {niveles.map((nivel) => (
            <div
              key={nivel.nombre}
              data-cy={`nivel-card-${slugify(nivel.nombre)}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:border-slate-300 hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className={`text-xs font-black uppercase tracking-wider pb-2 border-b border-slate-100 ${nivel.color.includes('text-primary') ? 'text-primary' : 'text-slate-400'}`}>
                  {nivel.nombre}
                </div>
                <div className="mt-4 space-y-1">
                  <div className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {nivel.estudiantes}
                  </div>
                  <p data-cy={`nivel-estudiantes-${slugify(nivel.nombre)}`} className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">
                    Alumnos Matriculados
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span data-cy={`nivel-docentes-${slugify(nivel.nombre)}`}>
                  Plana Docente: <strong className="text-slate-900">{nivel.docentes}</strong>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
            </div>
          ))}
        </div>

        {/* 🔴 SECCIÓN CENTRAL ASIMÉTRICA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* BLOQUE IZQUIERDO: DETALLE CEBA BENTO STYLE */}
          <div data-cy="ceba-section" className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Educación Básica Alternativa (CEBA)
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Inclusión y flexibilidad horaria institucional</p>
              </div>
              <span className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-md self-start sm:self-center">
                Régimen Nocturno
              </span>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">
              El despliegue académico nocturno opera bajo la modalidad consolidada de <span className="font-bold text-slate-900">CEBA</span>. Diseñado estratégicamente para proveer adaptabilidad curricular y horaria a perfiles que buscan la culminación oficial de su educación regular.
            </p>

            <div data-cy="ceba-publico-grid" className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {cebaPublico.map((item, index) => (
                <div
                  key={index}
                  data-cy={`ceba-item-${index}`}
                  className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 flex items-start gap-3 hover:bg-slate-50 transition-colors"
                >
                  <span className="text-primary font-bold text-xs mt-0.5 shrink-0">▪</span>
                  <p className="text-slate-700 text-xs font-bold leading-normal">{item}</p>
                </div>
              ))}
            </div>

            <div data-cy="certificacion-oficial" className="bg-slate-900 text-white rounded-xl p-5 relative overflow-hidden">
              <h3 className="font-extrabold text-base text-primary tracking-tight">
                Certificación Oficial de la Nación
              </h3>
              <p className="text-slate-300 text-xs mt-2 leading-relaxed max-w-2xl relative z-10">
                Los egresados del programa CEBA reciben una certificación con el mismo valor legal e institucional que la modalidad escolarizada regular, habilitando plenamente la postulación a universidades, escuelas de posgrado e institutos tecnológicos superiores.
              </p>
            </div>
          </div>

          {/* BLOQUE DERECHO: HORARIOS Y ESTRUCTURA */}
          <div data-cy="info-general-panel" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Distribución de Turnos
              </h2>
              <p className="text-xs text-slate-400 font-medium">Franjas de control operativo horario</p>
            </div>

            <div className="space-y-3.5">
              {[
                { n: 'Inicial', h: '🌅 Mañana: 7:00 AM - 12:45 PM | 🌇 Tarde: 1:00 PM - 6:00 PM' },
                { n: 'Primaria', h: '🌅 Mañana: 7:00 AM - 12:45 PM | 🌇 Tarde: 1:00 PM - 6:00 PM' },
                { n: 'Secundaria', h: '🌅 Mañana: 7:00 AM - 12:45 PM | 🌇 Tarde: 1:00 PM - 6:00 PM' },
                { n: 'CEBA', h: '🌙 Noche: 6:30 PM - 10:00 PM' },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-primary pl-4 py-1">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-900">{item.n}</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1 leading-relaxed">{item.h}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 🔴 TABLA ANALÍTICA DE RESUMEN INSTITUCIONAL */}
        <div data-cy="resumen-table-section" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Resumen Consolidado Académico
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Auditoría interna de secciones y personal activo</p>
          </div>

          <div className="overflow-x-auto w-full">
            <table data-cy="resumen-table" className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                  <th className="pb-3 font-bold">Estructura Nivel</th>
                  <th className="pb-3 font-bold">Estudiantes Activos</th>
                  <th className="pb-3 font-bold">Docentes Registrados</th>
                  <th className="pb-3 font-bold text-right">Estatus Global</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {niveles.map((nivel, index) => (
                  <tr
                    key={index}
                    data-cy={`table-row-${index}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 font-bold text-slate-900">{nivel.nombre}</td>
                    <td className="py-4 text-slate-500">{nivel.estudiantes} alumnos</td>
                    <td className="py-4 text-slate-500">{nivel.docentes} profesores</td>
                    <td className="py-4 text-right">
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider">
                        <span className="w-1 h-1 rounded-full bg-emerald-500" />
                        Activo
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}