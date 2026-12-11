package cl.duoc.portafolio.controller;

import cl.duoc.portafolio.dto.ProyectoRequest;
import cl.duoc.portafolio.model.Proyecto;
import cl.duoc.portafolio.service.ProyectoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/proyectos")
@Tag(name = "3. Proyectos", description = "CRUD de proyectos: lectura pública, escritura solo ADMIN")
public class ProyectoController {
    private final ProyectoService service;

    public ProyectoController(ProyectoService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "Listar proyectos")
    public List<Proyecto> listar() { return service.listar(); }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un proyecto por id")
    public Proyecto obtener(@PathVariable Long id) { return service.obtener(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear proyecto (ADMIN)")
    public Proyecto crear(@Valid @RequestBody ProyectoRequest p) { return service.crear(p); }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar proyecto (ADMIN)")
    public Proyecto actualizar(@PathVariable Long id, @Valid @RequestBody ProyectoRequest p) {
        return service.actualizar(id, p);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar proyecto (ADMIN)")
    public void eliminar(@PathVariable Long id) { service.eliminar(id); }
}
