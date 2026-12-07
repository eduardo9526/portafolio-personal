import { Introduccion } from '../components/Introduccion';
import { Noticias } from '../components/Noticias';
import { Proyectos } from '../components/Proyectos';
import Contacto from '../components/Contacto';
import VideoPresentacion from '../components/VideoPresentacion';
import { SITIO } from '../config/sitio';

function Inicio() {
  return (
    // El <main> está en App.jsx; aquí cada bloque es un <section>
    <>
      <Introduccion nombre={SITIO.nombre} descripcion={SITIO.descripcion} github={SITIO.github} foto={SITIO.foto} />
      <Noticias titulo="Últimas Noticias" limite={3} />
      <Proyectos titulo="Mis Proyectos" colorBadge="dark" />
      <VideoPresentacion url={SITIO.video} titulo="Video de presentación del proyecto" />
      <Contacto titulo="Contáctame" textoBoton="Enviar mensaje" />
    </>
  );
}

export default Inicio;
