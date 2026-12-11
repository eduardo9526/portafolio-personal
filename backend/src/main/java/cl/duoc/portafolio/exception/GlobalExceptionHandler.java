package cl.duoc.portafolio.exception;

import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Todas las respuestas de error tienen el mismo formato: { "error": "mensaje" }.
 * Nunca se envían al cliente trazas, SQL, nombres de clases ni el texto interno de la excepción:
 * el detalle técnico solo queda en el log del servidor.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /** Errores de validación (@NotBlank, @Email, @Size...) -> 400 */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> validacion(MethodArgumentNotValidException ex) {
        String detalle = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .reduce((a, b) -> a + "; " + b).orElse("Datos inválidos");
        return error(HttpStatus.BAD_REQUEST, detalle);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, String>> restricciones(ConstraintViolationException ex) {
        return error(HttpStatus.BAD_REQUEST, "Datos inválidos");
    }

    /** JSON mal formado o con tipos incorrectos (p. ej. un rol inexistente) -> 400 sin detalles del parser. */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> jsonInvalido(HttpMessageNotReadableException ex) {
        return error(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es válido");
    }

    /** Parámetro de URL con tipo incorrecto (p. ej. /api/noticias/abc) -> 400 */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> tipoInvalido(MethodArgumentTypeMismatchException ex) {
        return error(HttpStatus.BAD_REQUEST, "Parámetro inválido: " + ex.getName());
    }

    /** Violación de restricciones de la BD (único, largo, etc.) -> 409 sin el SQL */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> integridad(DataIntegrityViolationException ex) {
        log.warn("Violación de integridad de datos: {}", ex.getMostSpecificCause().getMessage());
        return error(HttpStatus.CONFLICT, "Los datos entran en conflicto con información existente");
    }

    /** 429: demasiados intentos. Indica cuánto esperar con la cabecera Retry-After. */
    @ExceptionHandler(DemasiadosIntentosException.class)
    public ResponseEntity<Map<String, String>> demasiados(DemasiadosIntentosException ex) {
        return ResponseEntity.status(ex.getStatusCode())
                .header("Retry-After", String.valueOf(Math.max(1, ex.getSegundosEspera())))
                .body(Map.of("error", String.valueOf(ex.getReason())));
    }

    /** Errores lanzados por los services (404, 401, 409, 400...): sus mensajes son textos propios. */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> estado(ResponseStatusException ex) {
        String reason = ex.getReason();
        return error(ex.getStatusCode(), reason != null ? reason : mensajeGenerico(ex.getStatusCode()));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> accesoDenegado(AccessDeniedException ex) {
        return error(HttpStatus.FORBIDDEN, "No tienes permisos para realizar esta acción");
    }

    /**
     * Cualquier otro error. Si es un error HTTP conocido de Spring (404 de ruta, 405 método,
     * 415 tipo de contenido...) se responde con su código; si no, 500. Siempre con mensaje genérico.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> inesperado(Exception ex) {
        if (ex instanceof ErrorResponse er) {
            return error(er.getStatusCode(), mensajeGenerico(er.getStatusCode()));
        }
        log.error("Error no controlado", ex);
        return error(HttpStatus.INTERNAL_SERVER_ERROR, mensajeGenerico(HttpStatus.INTERNAL_SERVER_ERROR));
    }

    private static ResponseEntity<Map<String, String>> error(HttpStatusCode status, String mensaje) {
        return ResponseEntity.status(status).body(Map.of("error", mensaje));
    }

    private static String mensajeGenerico(HttpStatusCode status) {
        return switch (status.value()) {
            case 400 -> "Petición inválida";
            case 401 -> "Debes iniciar sesión";
            case 403 -> "No tienes permisos para realizar esta acción";
            case 404 -> "Recurso no encontrado";
            case 405 -> "Método no permitido";
            case 415 -> "Tipo de contenido no soportado";
            default -> status.is5xxServerError() ? "Error interno del servidor" : "Error en la petición";
        };
    }
}
