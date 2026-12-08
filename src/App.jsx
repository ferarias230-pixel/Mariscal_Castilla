import React, { useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { adminAPI } from './api';

import Navbar from './Componentes/Navbar/Navbar';
import Footer from './Componentes/Footer/Footer';

import Servicios from './Componentes/Servicios/Servicios';
import Nosotros from './Componentes/Nosotros/Nosotros';
import Error404 from './Componentes/Error404/Error404';
import SeccionPrincipal from './Componentes/Hero/SeccionPrincipal';
import Publicaciones from './Componentes/Hero/Publicaciones';
import Contactanos from './Componentes/Contactanos/Contactanos';
import WhatsappButton from './Componentes/WhatsApp/WhatsApp';
import Login from './Componentes/Login/Login';
import Informacion from './Componentes/Informacion/Informacion';
import Blog from './Componentes/Blog/Blog';
import Dashboard from './Componentes/Dashboard/Dashboard';
import ScrollToTopButton from './Componentes/Botondescroll/ScrollToTopButton';
// 🔴 IMPORTACIONES CORREGIDAS SEGÚN TU ESTRUCTURA
import AdminLogin from "./Componentes/Admin/AdminLogin";
import AdminControlPanel from "./Componentes/Admin/AdminControlPanel";

const Layout = () => {
  return (
    <>
      <a className="skip-link" href="#main-content">Saltar al contenido principal</a>
      <Navbar />

      <main id="main-content" className="pt-0">
        <Outlet />
      </main>

      <Footer />

      {/* Botón WhatsApp */}
      <WhatsappButton />

      {/* Botón subir al inicio */}
      <ScrollToTopButton />
    </>
  );
};

const router = createBrowserRouter([
  // 1. RUTAS PÚBLICAS E INSTITUCIONALES (Llevan Navbar y Footer)
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <>
            <SeccionPrincipal />
            <Publicaciones />
          </>
        ),
      },
      {
        path: 'nosotros',
        element: <Nosotros />,
      },
      {
        path: 'informacion',
        element: <Informacion />,
      },
      {
        path: 'servicios',
        element: <Servicios />,
      },
      {
        path: 'contactanos',
        element: <Contactanos />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'blog',
        element: <Blog />,
      },
      {
        path: '*',
        element: <Error404 />,
      },
    ],
  },
  {
    path: '/login',
    element: <Login />,
  },
  
  // 2. RUTAS ADMINISTRATIVAS EXCLUSIVAS (Pantalla completa, independientes del Layout)
  {
    path: '/admin-login',
    element: <AdminLogin />,
  },
  {
    path: '/admin-control-panel',
    element: <AdminControlPanel />,
  },
]);

export default function App() {
  // Aplica en toda la app (todas las páginas, no solo el panel admin) los
  // colores de marca guardados en la tabla `configuracion_sitio`. Así, el
  // cambio que un administrador hace en "Configuración General > Identidad
  // Cromática" se refleja de inmediato en `--color-primary`/`--color-secondary`,
  // que a su vez alimentan las clases Tailwind `primary`/`secondary`.
  useEffect(() => {
    adminAPI
      .getConfig()
      .then((config) => {
        const colores = config?.colors;
        if (!colores) return;
        const raiz = document.documentElement.style;
        if (colores.colorPrimary) raiz.setProperty("--color-primary", colores.colorPrimary);
        if (colores.colorSecondary) raiz.setProperty("--color-secondary", colores.colorSecondary);
      })
      .catch((err) => console.error("No se pudo aplicar la configuración de colores:", err));
  }, []);

  return <RouterProvider router={router} />;
}