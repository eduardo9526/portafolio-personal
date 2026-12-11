function Footer({ nombre, github, anio = new Date().getFullYear() }) {
  return (
    <footer className="bg-dark text-white text-center py-4 mt-auto">
      <div className="container">
        <p className="mb-2">© {anio} {nombre}. Todos los derechos reservados.</p>
        <a href={github || undefined} target={github ? "_blank" : undefined} rel="noreferrer" className="text-white fs-4" aria-label="GitHub">
          <i className="bi bi-github" />
        </a>
      </div>
    </footer>
  );
}

export default Footer;
