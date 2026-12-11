package cl.duoc.portafolio.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/** Todas las respuestas de error tienen el mismo formato: { "error": "mensaje" }. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /** Errores de validación (@NotBlank, @Email, @Size...) -> 400 */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> validacion(MethodArgumentNotValidException ex) {
        String detalle = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .reduce((a, b) -> a + "; " + b).orElse("Datos inválidos");
        return ResponseEntity.badRequest().body(Map.of("error", detalle));
    }

    /** 429: demasiados intentos. Indica cuánto esperar con la cabecera Retry-After. */
    @ExceptionHandler(DemasiadosIntentosException.class)
    public ResponseEntity<Map<String, String>> demasiados(DemasiadosIntentosException ex) {
        return ResponseEntity.status(ex.getStatusCode())
                .header("Retry-After", String.valueOf(Math.max(1, ex.getSegundosEspera())))
                .body(Map.of("error", String.valueOf(ex.getReason())));
    }

    /** Errores lanzados por los services (404, 401, 409, 400...) */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> estado(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("error", String.valueOf(ex.getReason())));
    }
}
