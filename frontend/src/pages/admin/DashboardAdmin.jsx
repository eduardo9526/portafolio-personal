import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Tab, Table, Tabs } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { mensajesService, noticiasService, proyectosService, usuariosService } from '../../services';
import { useAuth } from '../../auth/useAuth';
import Estado from '../../components/Estado';

/** Llama en paralelo a los 4 endpoints que necesita el panel. */
async function obtenerDatosPanel() {
  const [noticias, proyectos, mensajes, usuarios] = await Promise.all([
    noticiasService.listar(),
    proyectosService.listar(),
    mensajesService.listar(),
    usuariosService.listar(),
  ]);
  return { noticias, proyectos, mensajes, usuarios };
}

/**
 * Panel de administración (solo ADMIN, protegido en App.jsx y en el backend).
 * Consume los endpoints protegidos de la API con el JWT del administrador.
 */
function DashboardAdmin() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState({ noticias: [], proyectos: [], mensajes: [], usuarios: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  /**
   * Pide los 4 recursos a la API y guarda el resultado en el estado.
   * Los setState ocurren DESPUÉS de la respuesta (dentro de .then/.catch), no de forma
   * síncrona en el efecto: eso es lo que exige la regla react-hooks/set-state-in-effect.
   * "activo" evita actualizar el estado si el componente ya se desmontó.
   */
  const cargar = useCallback((activo = () => true) =>
    obtenerDatosPanel()
      .then((nuevos) => {
        if (!activo()) return;
        setDatos(nuevos);
        setError('');
      })
      .catch((e) => activo() && setError(e.message))
      .finally(() => activo() && setCargando(false)), []);

  useEffect(() => {
    let montado = true;
    cargar(() => montado);
    return () => {
      montado = false;
    };
  }, [cargar]);

  /** Ejecuta una acción contra la API, muestra el resultado y recarga los datos. */
  const ejecutar = async (accion, textoOk, confirmar) => {
    if (confirmar && !window.confirm(confirmar)) return;
    try {
      await accion();
      setAviso({ tipo: 'success', texto: textoOk });
      await cargar();
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e.message });
    }
  };

  const { noticias, proyectos, mensajes, usuarios } = datos;

  return (
    <section className="container py-4" aria-labelledby="titulo-panel">
      <h1 id="titulo-panel" className="h2 mb-1">⚙️ Panel de Administración</h1>
      <p className="text-muted">Sesión de <strong>{usuario}</strong> (ADMIN)</p>

      {aviso.texto && (
        <Alert variant={aviso.tipo} dismissible onClose={() => setAviso({ tipo: '', texto: '' })}>
          {aviso.texto}
        </Alert>
      )}

      <Estado cargando={cargando} error={error}>
        <div className="row mb-4 g-2">
          {[
            ['primary', noticias.length, 'Noticias'],
            ['success', proyectos.length, 'Proyectos'],
            ['warning', mensajes.length, 'Mensajes'],
            ['info', usuarios.length, 'Usuarios'],
          ].map(([color, total, texto]) => (
            <div className="col-6 col-md-3" key={texto}>
              <div className={`card bg-${color} ${color === 'warning' || color === 'info' ? 'text-dark' : 'text-white'} p-3 shadow-sm`}>
                <h3 className="mb-0">{total}</h3>
                <p className="mb-0">{texto}</p>
              </div>
            </div>
          ))}
        </div>

        <Tabs defaultActiveKey="noticias" className="mb-3">
          <Tab eventKey="noticias" title="Noticias">
            <div className="d-flex justify-content-end mb-2">
              <Link to="/admin/noticias/nueva" className="btn btn-success">+ Nueva noticia</Link>
            </div>
            <Table striped hover responsive className="align-middle">
              <thead className="table-dark">
                <tr><th>ID</th><th>Título</th><th>Categoría</th><th>Fecha</th><th>Autor</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {noticias.map((n) => (
                  <tr key={n.id}>
                    <td>{n.id}</td>
                    <td>{n.titulo}</td>
                    <td><Badge bg="info" text="dark">{n.categoria}</Badge></td>
                    <td>{n.fecha}</td>
                    <td>{n.autor || '-'}</td>
                    <td className="text-nowrap">
                      <Link to={`/admin/noticias/${n.id}/editar`} className="btn btn-sm btn-outline-warning me-2">Editar</Link>
                      <Button size="sm" variant="danger"
                        onClick={() => ejecutar(() => noticiasService.eliminar(n.id), 'Noticia eliminada', `¿Eliminar "${n.titulo}"?`)}>
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Tab>

          <Tab eventKey="proyectos" title="Proyectos">
            <div className="d-flex justify-content-end mb-2">
              <Link to="/admin/proyectos/nuevo" className="btn btn-success">+ Nuevo proyecto</Link>
            </div>
            <Table striped hover responsive className="align-middle">
              <thead className="table-dark">
                <tr><th>ID</th><th>Título</th><th>Tecnologías</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {proyectos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.titulo}</td>
                    <td>{p.tecnologias.join(', ')}</td>
                    <td className="text-nowrap">
                      <Link to={`/admin/proyectos/${p.id}/editar`} className="btn btn-sm btn-outline-warning me-2">Editar</Link>
                      <Button size="sm" variant="danger"
                        onClick={() => ejecutar(() => proyectosService.eliminar(p.id), 'Proyecto eliminado', `¿Eliminar "${p.titulo}"?`)}>
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Tab>

          <Tab eventKey="mensajes" title={`Mensajes (${mensajes.length})`}>
            {mensajes.length === 0 ? (
              <Alert variant="secondary">No hay mensajes de contacto.</Alert>
            ) : (
              <div className="list-group">
                {mensajes.map((m) => (
                  <article key={m.id} className="list-group-item d-flex justify-content-between align-items-start p-3">
                    <div>
                      <h6 className="mb-1">
                        {m.nombre} <span className="text-muted fw-normal">({m.correo})</span>{' '}
                        {m.autor ? <Badge bg="primary">usuario: {m.autor}</Badge> : <Badge bg="secondary">anónimo</Badge>}
                      </h6>
                      <p className="mb-1 texto-multilinea">{m.mensaje}</p>
                      <small className="text-muted">Fecha: {m.fecha}</small>
                    </div>
                    <Button size="sm" variant="outline-danger" className="ms-2"
                      onClick={() => ejecutar(() => mensajesService.eliminar(m.id), 'Mensaje eliminado', '¿Eliminar este mensaje?')}>
                      Eliminar
                    </Button>
                  </article>
                ))}
              </div>
            )}
          </Tab>

          <Tab eventKey="usuarios" title="Usuarios y roles">
            <Table striped hover responsive className="align-middle">
              <thead className="table-dark">
                <tr><th>ID</th><th>Usuario</th><th>Rol</th><th>Registro</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const esYo = u.username === usuario;
                  return (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.username} {esYo && <Badge bg="dark">tú</Badge>}</td>
                      <td className="columna-rol">
                        <Form.Select size="sm" value={u.rol} disabled={esYo} aria-label={`Rol de ${u.username}`}
                          onChange={(e) => ejecutar(() => usuariosService.cambiarRol(u.id, e.target.value), `Rol de ${u.username} actualizado a ${e.target.value}`)}>
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </Form.Select>
                      </td>
                      <td>{u.fechaRegistro ? new Date(u.fechaRegistro).toLocaleDateString('es-CL') : '-'}</td>
                      <td>
                        <Button size="sm" variant="danger" disabled={esYo}
                          onClick={() => ejecutar(() => usuariosService.eliminar(u.id), 'Usuario eliminado', `¿Eliminar al usuario ${u.username}?`)}>
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Tab>
        </Tabs>
      </Estado>
    </section>
  );
}

export default DashboardAdmin;
