package cl.duoc.portafolio.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Formulario de contacto (público). No incluye id, fecha ni usuario: los define el servidor. */
public record MensajeRequest(
        @NotBlank(message = "el nombre es obligatorio")
        @Size(max = 100, message = "máximo 100 caracteres")
        String nombre,
        @NotBlank(message = "el correo es obligatorio")
        @Email(message = "correo no válido")
        @Size(max = 150, message = "máximo 150 caracteres")
        String correo,
        @NotBlank(message = "el mensaje es obligatorio")
        @Size(max = 4000, message = "máximo 4000 caracteres")
        String mensaje) {}
