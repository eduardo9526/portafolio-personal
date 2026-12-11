package cl.duoc.portafolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Sin largo mínimo de clave: así siguen funcionando las cuentas creadas antes (y el seed local). */
public record LoginRequest(
        @NotBlank(message = "el usuario es obligatorio")
        @Size(max = 50, message = "máximo 50 caracteres")
        String username,
        @NotBlank(message = "la contraseña es obligatoria")
        @Size(max = 128, message = "máximo 128 caracteres")
        String password) {}
