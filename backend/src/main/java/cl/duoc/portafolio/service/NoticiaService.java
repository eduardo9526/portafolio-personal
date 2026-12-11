package cl.duoc.portafolio.service;

import cl.duoc.portafolio.dto.NoticiaRequest;
import cl.duoc.portafolio.model.Noticia;
import cl.duoc.portafolio.repository.NoticiaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class NoticiaService {
    private final NoticiaRepository repo;

    public NoticiaService(NoticiaRepository repo) { this.repo = repo; }

    public List<Noticia> listar(String categoria) {
        return (categoria == null || categoria.isBlank())
                ? repo.findAllByOrderByFechaDescIdDesc()
                : repo.findByCategoriaIgnoreCaseOrderByFechaDescIdDesc(categoria.trim());
    }

    /** Categorías distintas que tienen noticias. */
    public List<String> categorias() {
        return repo.findAll().stream().map(Noticia::getCategoria).filter(c -> c != null).distinct().sorted().toList();
    }

    public Noticia obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Noticia no encontrada"));
    }

    /** Reglas: el id lo genera la BD, la fecha la pone el servidor y el autor viene del token. */
    public Noticia crear(NoticiaRequest datos, String autor) {
        Noticia n = new Noticia();
        copiar(datos, n);
        n.setFecha(LocalDate.now());
        n.setAutor(autor);
        return repo.save(n);
    }

    public Noticia actualizar(Long id, NoticiaRequest datos) {
        Noticia n = obtener(id);
        copiar(datos, n);
        return repo.save(n);
    }

    /** Solo se copian los campos editables (nunca id, fecha ni autor). */
    private void copiar(NoticiaRequest datos, Noticia n) {
        n.setTitulo(datos.titulo().trim());
        n.setContenido(datos.contenido().trim());
        n.setCategoria(normalizarCategoria(datos.categoria()));
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }

    private String normalizarCategoria(String c) {
        return (c == null || c.isBlank()) ? "General" : c.trim();
    }
}
