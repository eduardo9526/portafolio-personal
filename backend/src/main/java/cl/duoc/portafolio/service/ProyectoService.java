package cl.duoc.portafolio.service;

import cl.duoc.portafolio.dto.ProyectoRequest;
import cl.duoc.portafolio.model.Proyecto;
import cl.duoc.portafolio.repository.ProyectoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProyectoService {
    private final ProyectoRepository repo;

    public ProyectoService(ProyectoRepository repo) { this.repo = repo; }

    public List<Proyecto> listar() { return repo.findAll(); }

    public Proyecto obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
    }

    public Proyecto crear(ProyectoRequest datos) {
        Proyecto p = new Proyecto();
        copiar(datos, p);
        return repo.save(p);
    }

    public Proyecto actualizar(Long id, ProyectoRequest datos) {
        Proyecto p = obtener(id);
        copiar(datos, p);
        return repo.save(p);
    }

    /** Solo se copian los campos editables (nunca el id). URLs vacías se guardan como null. */
    private void copiar(ProyectoRequest datos, Proyecto p) {
        p.setTitulo(datos.titulo().trim());
        p.setDescripcion(datos.descripcion() == null ? null : datos.descripcion().trim());
        p.setTecnologias(limpiar(datos.tecnologias()));
        p.setImagen(vacioANull(datos.imagen()));
        p.setLink(vacioANull(datos.link()));
    }

    private static String vacioANull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    public void eliminar(Long id) { repo.delete(obtener(id)); }

    /** Quita tecnologías vacías o repetidas. */
    private List<String> limpiar(List<String> tecnologias) {
        if (tecnologias == null) return List.of();
        return tecnologias.stream()
                .filter(t -> t != null && !t.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }
}
