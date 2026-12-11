package cl.duoc.portafolio.controller;

import cl.duoc.portafolio.dto.MensajeRequest;
import cl.duoc.portafolio.model.Mensaje;
import cl.duoc.portafolio.security.LimitadorIntentos;
import cl.duoc.portafolio.service.MensajeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/mensajes")
@Tag(name = "4. Mensajes de contacto", description = "Enviar es público; 'mios' requiere sesión; listar/eliminar solo ADMIN")
public class MensajeController {
    private final MensajeService service;
    private final LimitadorIntentos limitador;

    public MensajeController(MensajeService service, LimitadorIntentos limitador) {
        this.service = service;
        this.limitador = limitador;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enviar mensaje de contacto (público; si hay token se asocia al usuario)")
    public Mensaje crear(@Valid @RequestBody MensajeRequest m, Principal principal, HttpServletRequest request) {
        limitador.consumirMensaje(request.getRemoteAddr()); // anti-spam: máximo N mensajes por IP
        return service.crear(m, principal != null ? principal.getName() : null);
    }

    @GetMapping("/mios")
    @Operation(summary = "Mis mensajes enviados (USER o ADMIN)")
    public List<Mensaje> mios(Principal principal) {
        return service.mensajesDe(principal.getName());
    }

    @GetMapping
    @Operation(summary = "Listar todos los mensajes (ADMIN)")
    public List<Mensaje> listar() { return service.listar(); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar mensaje (ADMIN)")
    public void eliminar(@PathVariable Long id) { service.eliminar(id); }
}
