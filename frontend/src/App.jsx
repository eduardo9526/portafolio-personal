import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import CustomNavbar from './components/CustomNavbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Inicio from './pages/Inicio';
import Categorias from './pages/Categorias';
import DetalleNoticia from './pages/DetalleNoticia';
import Login from './pages/Login';
import Registro from './pages/Registro';
import MiCuenta from './pages/MiCuenta';
import NoAutorizado from './pages/NoAutorizado';
import NoEncontrado from './pages/NoEncontrado';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import NoticiaForm from './pages/admin/NoticiaForm';
import ProyectoForm from './pages/admin/ProyectoForm';
import { SITIO } from './config/sitio';

/**
 * Mapa de rutas y permisos:
 *  Público  : /  /categorias  /noticias/:id  /login  /registro
 *  USER/ADMIN: /mi-cuenta
 *  Solo ADMIN: /admin  /admin/noticias/*  /admin/proyectos/*
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="d-flex flex-column min-vh-100">
          <header>
            <CustomNavbar nombreSitio={SITIO.titulo} />
          </header>
          {/* <main>: contenido principal de cada página */}
          <main id="contenido" className="flex-grow-1">
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/categorias" element={<Categorias />} />
              <Route path="/noticias/:id" element={<DetalleNoticia />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />
              <Route path="/no-autorizado" element={<NoAutorizado />} />

              <Route path="/mi-cuenta" element={
                <ProtectedRoute roles={['USER', 'ADMIN']}><MiCuenta /></ProtectedRoute>
              } />

              <Route path="/admin" element={
                <ProtectedRoute roles={['ADMIN']}><DashboardAdmin /></ProtectedRoute>
              } />
              <Route path="/admin/noticias/nueva" element={
                <ProtectedRoute roles={['ADMIN']}><NoticiaForm key="nueva" /></ProtectedRoute>
              } />
              <Route path="/admin/noticias/:id/editar" element={
                <ProtectedRoute roles={['ADMIN']}><NoticiaForm key="editar" /></ProtectedRoute>
              } />
              <Route path="/admin/proyectos/nuevo" element={
                <ProtectedRoute roles={['ADMIN']}><ProyectoForm key="nuevo" /></ProtectedRoute>
              } />
              <Route path="/admin/proyectos/:id/editar" element={
                <ProtectedRoute roles={['ADMIN']}><ProyectoForm key="editar" /></ProtectedRoute>
              } />

              <Route path="*" element={<NoEncontrado />} />
            </Routes>
          </main>
          <Footer nombre={SITIO.nombre} descripcion={SITIO.descripcion} github={SITIO.github} />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
