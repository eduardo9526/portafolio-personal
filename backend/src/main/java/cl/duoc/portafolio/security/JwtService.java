package cl.duoc.portafolio.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Genera y valida tokens JWT firmados con HMAC-SHA256.
 * Estructura del token: header.payload.firma
 *   payload = { sub: username, rol: ADMIN|USER, iat: emitido, exp: expira }
 * Si alguien modifica el payload, la firma deja de coincidir y el token se rechaza.
 */
@Service
public class JwtService {
    /** HS256 necesita una clave de al menos 256 bits = 32 bytes. */
    static final int LARGO_MINIMO_SECRETO = 32;

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs) {
        validarSecreto(secret);
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    /**
     * El secreto ya no tiene un valor por defecto publicado en el repositorio:
     * si falta o es corto, la aplicación se detiene con un mensaje que explica qué hacer.
     */
    static void validarSecreto(String secret) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("Falta la variable de entorno JWT_SECRET. En Windows ejecuta: "
                    + "setx JWT_SECRET \"una-clave-larga-y-aleatoria-de-32-o-mas-caracteres\" y abre una nueva terminal.");
        }
        if (secret.getBytes(StandardCharsets.UTF_8).length < LARGO_MINIMO_SECRETO) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos " + LARGO_MINIMO_SECRETO + " caracteres.");
        }
    }

    public String generarToken(String username, String rol) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(username)
                .claim("rol", rol)
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + expirationMs))
                .signWith(key)
                .compact();
    }

    /** Lanza ExpiredJwtException si expiró, o JwtException si la firma/formato es inválido. */
    public Claims leerToken(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }

    public long getExpirationMs() { return expirationMs; }
}
