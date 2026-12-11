package cl.duoc.portafolio.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

/**
 * Genera y valida tokens JWT firmados con HMAC-SHA256.
 * Estructura del token: header.payload.firma
 *   payload = { sub: username, uid: id, rol: ADMIN|USER, auth_time: login original, iat: emitido, exp: expira }
 * Si alguien modifica el payload, la firma deja de coincidir y el token se rechaza.
 *
 * El "rol" del token solo es informativo para el frontend: en cada petición el backend
 * vuelve a leer el rol desde la BD (ver JwtAuthFilter).
 * Una sesión puede renovarse con /api/auth/refresh, pero nunca más allá de
 * app.jwt.max-session-ms desde el login original (por defecto 8 horas).
 */
@Service
public class JwtService {
    public static final String CLAIM_UID = "uid";
    public static final String CLAIM_ROL = "rol";
    public static final String CLAIM_AUTH_TIME = "auth_time";

    private final SecretKey key;
    private final long expirationMs;
    private final long maxSesionMs;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs,
                      @Value("${app.jwt.max-session-ms:28800000}") long maxSesionMs) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.maxSesionMs = maxSesionMs;
    }

    /** Token para un login nuevo: la sesión comienza ahora. */
    public String generarToken(Long uid, String username, String rol) {
        return generarToken(uid, username, rol, Instant.now());
    }

    /**
     * Token que conserva el inicio de sesión original (renovación).
     * La expiración nunca supera inicioSesion + duración máxima de la sesión.
     */
    public String generarToken(Long uid, String username, String rol, Instant inicioSesion) {
        long ahora = System.currentTimeMillis();
        long expira = Math.min(ahora + expirationMs, inicioSesion.toEpochMilli() + maxSesionMs);
        return Jwts.builder()
                .subject(username)
                .claim(CLAIM_UID, uid)
                .claim(CLAIM_ROL, rol)
                .claim(CLAIM_AUTH_TIME, inicioSesion.getEpochSecond())
                .issuedAt(new Date(ahora))
                .expiration(new Date(expira))
                .signWith(key)
                .compact();
    }

    /** Lanza ExpiredJwtException si expiró, o JwtException si la firma/formato es inválido. */
    public Claims leerToken(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }

    /** true si la sesión ya superó su duración máxima (o no trae inicio de sesión). */
    public boolean sesionVencida(Instant inicioSesion) {
        return inicioSesion == null || Instant.now().isAfter(inicioSesion.plusMillis(maxSesionMs));
    }

    /** Milisegundos de vida del token recién emitido (para informar al frontend). */
    public long vidaRestanteMs(String token) {
        return Math.max(0, leerToken(token).getExpiration().getTime() - System.currentTimeMillis());
    }
}
