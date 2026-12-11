package cl.duoc.portafolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Datos de registro. No tiene campo "rol": aunque el cliente lo envíe, se ignora
 * (el backend siempre asigna USER). La clave máxima es 72 porque BCrypt no usa más bytes.
 */
public record RegisterRequest(
        @NotBlank(message = "el usuario es obligatorio")
        @Size(min = 3, max = 50, message = "debe tener entre 3 y 50 caracteres")
        @Pattern(regexp = "[a-zA-Z0-9._-]+", message = "solo letras, números, punto, guion o guion bajo")
        String username,
        @NotBlank(message = "la contraseña es obligatoria")
        @Size(min = 8, max = 72, message = "debe tener entre 8 y 72 caracteres")
        String password) {}
