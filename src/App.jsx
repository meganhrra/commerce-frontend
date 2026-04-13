import { Routes, Route } from 'react-router-dom'

import PublicLayout from './components/layout/PublicLayout'
import AdminLayout from './components/layout/AdminLayout'

import ProtectedRoute from './components/guards/ProtectedRoute'
import GuestRoute from './components/guards/GuestRoute'
import VendedorRoute from './components/guards/VendedorRoute'
import AdminRoute from './components/guards/AdminRoute'

import HomePage from './pages/public/HomePage'
import CatalogoPage from './pages/public/CatalogoPage'
import DetallePage from './pages/public/DetallePage'
import BuscarPage from './pages/public/BuscarPage'
import LoginPage from './pages/public/LoginPage'
import RegistroPage from './pages/public/RegistroPage'
import RecuperarPage from './pages/public/RecuperarPage'
import RestablecerPage from './pages/public/RestablecerPage'
import NotFoundPage from './pages/public/NotFoundPage'

import MisArticulosPage from './pages/vendedor/MisArticulosPage'
import PerfilPage from './pages/vendedor/PerfilPage'
import NotificacionesPage from './pages/vendedor/NotificacionesPage'

import DashboardPage from './pages/admin/DashboardPage'
import UsuariosPage from './pages/admin/UsuariosPage'
import UsuarioDetallePage from './pages/admin/UsuarioDetallePage'
import ArticulosAdminPage from './pages/admin/ArticulosAdminPage'
import ArticuloDetalleAdminPage from './pages/admin/ArticuloDetalleAdminPage'
import AprobarPage from './pages/admin/AprobarPage'
import HistorialModeracionPage from './pages/admin/HistorialModeracionPage'
import HistorialUsuariosPage from './pages/admin/HistorialUsuariosPage'
import CategoriasAdminPage from './pages/admin/CategoriasAdminPage'
import NotificacionesAdminPage from './pages/admin/NotificacionesAdminPage'

export default function App() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogo" element={<CatalogoPage />} />
        <Route path="/catalogo/:id" element={<DetallePage />} />
        <Route path="/buscar" element={<BuscarPage />} />
      </Route>

      {/* Rutas solo para no autenticados */}
      <Route element={<GuestRoute />}>
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegistroPage />} />
          <Route path="/recuperar" element={<RecuperarPage />} />
          <Route path="/restablecer" element={<RestablecerPage />} />
        </Route>
      </Route>

      {/* Rutas autenticadas (cualquier rol) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<PublicLayout />}>
          <Route path="/perfil" element={<PerfilPage />} />
          <Route path="/notificaciones" element={<NotificacionesPage />} />
        </Route>

        {/* Rutas solo vendedor */}
        <Route element={<VendedorRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="/mis-articulos" element={<MisArticulosPage />} />
          </Route>
        </Route>
      </Route>

      {/* Rutas admin */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<DashboardPage />} />
          <Route path="/admin/usuarios" element={<UsuariosPage />} />
          <Route path="/admin/usuarios/:id" element={<UsuarioDetallePage />} />
          <Route path="/admin/articulos" element={<ArticulosAdminPage />} />
          <Route path="/admin/articulos/:id" element={<ArticuloDetalleAdminPage />} />
          <Route path="/admin/aprobar" element={<AprobarPage />} />
          <Route path="/admin/historial" element={<HistorialModeracionPage />} />
          <Route path="/admin/historial-usuarios" element={<HistorialUsuariosPage />} />
          <Route path="/admin/categorias" element={<CategoriasAdminPage />} />
          <Route path="/admin/perfil" element={<PerfilPage />} />
          <Route path="/admin/notificaciones" element={<NotificacionesAdminPage />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
