package cl.duoc.portafolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Datos que el cliente puede enviar para crear/editar una noticia.
 * No incluye id, fecha ni autor: los define el servidor (evita asignación masiva).
 */
public record NoticiaRequest(
        @NotBlank(message = "el título es obligatorio")
        @Size(max = 150, message = "máximo 150 caracteres")
        String titulo,
        @NotBlank(message = "el contenido es obligatorio")
        @Size(max = 4000, message = "máximo 4000 caracteres")
        String contenido,
        @Size(max = 50, message = "máximo 50 caracteres")
        String categoria) {}
