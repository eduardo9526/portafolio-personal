package cl.duoc.portafolio.controller;

import cl.duoc.portafolio.dto.NoticiaRequest;
import cl.duoc.portafolio.model.Noticia;
import cl.duoc.portafolio.service.NoticiaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/noticias")
@Tag(name = "2. Noticias", description = "CRUD de noticias: lectura pública, escritura solo ADMIN")
public class NoticiaController {
    private final NoticiaService service;

    public NoticiaController(NoticiaService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "Listar noticias (opcional: ?categoria=Tecnología)")
    public List<Noticia> listar(@RequestParam(required = false) String categoria) {
        return service.listar(categoria);
    }

    @GetMapping("/categorias")
    @Operation(summary = "Listar categorías existentes")
    public List<String> categorias() { return service.categorias(); }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener una noticia por id")
    @ApiResponse(responseCode = "404", description = "No existe")
    public Noticia obtener(@PathVariable Long id) { return service.obtener(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear noticia (ADMIN)")
    @ApiResponse(responseCode = "401", description = "Sin token")
    @ApiResponse(responseCode = "403", description = "El rol no es ADMIN")
    public Noticia crear(@Valid @RequestBody NoticiaRequest n, Principal principal) {
        return service.crear(n, principal.getName());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar noticia (ADMIN)")
    public Noticia actualizar(@PathVariable Long id, @Valid @RequestBody NoticiaRequest n) {
        return service.actualizar(id, n);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar noticia (ADMIN)")
    public void eliminar(@PathVariable Long id) { service.eliminar(id); }
}
