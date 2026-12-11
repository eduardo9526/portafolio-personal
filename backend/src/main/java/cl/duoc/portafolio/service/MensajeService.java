package cl.duoc.portafolio.service;

import cl.duoc.portafolio.dto.MensajeRequest;
import cl.duoc.portafolio.model.Mensaje;
import cl.duoc.portafolio.repository.MensajeRepository;
import cl.duoc.portafolio.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class MensajeService {
    private final MensajeRepository repo;
    private final UsuarioRepository usuarios;

    public MensajeService(MensajeRepository repo, UsuarioRepository usuarios) {
        this.repo = repo;
        this.usuarios = usuarios;
    }

    public List<Mensaje> listar() { return repo.findAllByOrderByIdDesc(); }

    /** Historial de mensajes del usuario logueado. */
    public List<Mensaje> mensajesDe(String username) {
        return repo.findByUsuarioUsernameOrderByIdDesc(username);
    }

    /**
     * Cualquiera puede escribir (público). Si viene con token válido,
     * el mensaje se asocia al usuario autenticado.
     */
    public Mensaje crear(MensajeRequest datos, String username) {
        Mensaje m = new Mensaje();
        m.setNombre(datos.nombre().trim());
        m.setCorreo(datos.correo().trim());
        m.setMensaje(datos.mensaje().trim());
        m.setFecha(LocalDate.now());
        m.setUsuario(username == null ? null : usuarios.findByUsername(username).orElse(null));
        return repo.save(m);
    }

    public void eliminar(Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Mensaje no encontrado");
        repo.deleteById(id);
    }
}
