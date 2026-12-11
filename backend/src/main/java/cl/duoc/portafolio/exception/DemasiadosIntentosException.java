package cl.duoc.portafolio.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** 429 Too Many Requests: se superó el límite de intentos. Incluye los segundos de espera (cabecera Retry-After). */
public class DemasiadosIntentosException extends ResponseStatusException {
    private final long segundosEspera;

    public DemasiadosIntentosException(long segundosEspera) {
        super(HttpStatus.TOO_MANY_REQUESTS, "Demasiados intentos. Intenta de nuevo en "
                + Math.max(1, (segundosEspera + 59) / 60) + " minuto(s).");
        this.segundosEspera = segundosEspera;
    }

    public long getSegundosEspera() { return segundosEspera; }
}
