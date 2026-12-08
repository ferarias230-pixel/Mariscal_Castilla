/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colores de marca controlados desde Panel de Control > Configuración
        // General. Se definen como variables CSS en src/css/global.css y se
        // actualizan en tiempo real desde la base de datos (configuracion_sitio).
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
      },
    },
  },
  plugins: [],
}