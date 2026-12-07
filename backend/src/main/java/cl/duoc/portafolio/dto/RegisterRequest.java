package cl.duoc.portafolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "el usuario es obligatorio")
        @Size(min = 3, max = 50, message = "debe tener entre 3 y 50 caracteres")
        @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "usa solo letras, números, punto, guion o guion bajo")
        String username,
        @NotBlank(message = "la contraseña es obligatoria")
        @Size(min = 4, max = 72, message = "debe tener entre 4 y 72 caracteres")
        String password) {}
