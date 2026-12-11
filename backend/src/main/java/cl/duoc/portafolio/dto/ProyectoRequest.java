package cl.duoc.portafolio.dto;

import cl.duoc.portafolio.validation.UrlHttp;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Datos que el cliente puede enviar para crear/editar un proyecto (sin id).
 * "imagen" y "link" son opcionales, pero si vienen deben ser URLs http/https.
 */
public record ProyectoRequest(
        @NotBlank(message = "el título es obligatorio")
        @Size(max = 150, message = "máximo 150 caracteres")
        String titulo,
        @Size(max = 2000, message = "máximo 2000 caracteres")
        String descripcion,
        @Size(max = 20, message = "máximo 20 tecnologías")
        List<@Size(max = 50, message = "cada tecnología admite máximo 50 caracteres") String> tecnologias,
        @Size(max = 1000, message = "máximo 1000 caracteres")
        @UrlHttp
        String imagen,
        @Size(max = 1000, message = "máximo 1000 caracteres")
        @UrlHttp
        String link) {}
