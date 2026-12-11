package cl.duoc.portafolio.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Date;
import java.util.HexFormat;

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
 *
 * Secreto (app.jwt.secret / JWT_SECRET):
 *  - Perfil prod: obligatorio, mínimo 32 bytes.
 *  - Otros perfiles (desarrollo local, pruebas): si no se define, se genera uno aleatorio al arrancar.
 *  - El secreto que estuvo publicado en versiones antiguas del repositorio se rechaza siempre.
 */
@Service
public class JwtService {
    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final int MIN_BYTES_SECRETO = 32;
    /** SHA-256 del secreto antiguo que quedó en el historial de git: no debe usarse nunca. */
    private static final String HASH_SECRETO_FILTRADO =
            "25f98b14722d60c700e8972842636becb576d805b79ba4891c22dfe46d2b4ce4";

    public static final String CLAIM_UID = "uid";
    public static final String CLAIM_ROL = "rol";
    public static final String CLAIM_AUTH_TIME = "auth_time";

    private final SecretKey key;
    private final long expirationMs;
    private final long maxSesionMs;

    public JwtService(@Value("${app.jwt.secret:}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs,
                      @Value("${app.jwt.max-session-ms:28800000}") long maxSesionMs,
                      Environment env) {
        this.key = Keys.hmacShaKeyFor(resolverSecreto(secret, env.acceptsProfiles(Profiles.of("prod"))));
        this.expirationMs = expirationMs;
        this.maxSesionMs = maxSesionMs;
    }

    static byte[] resolverSecreto(String secret, boolean produccion) {
        if (secret == null || secret.isBlank()) {
            if (produccion) {
                throw new IllegalStateException("JWT_SECRET es obligatorio en el perfil prod");
            }
            log.warn("JWT_SECRET no definido: se usa un secreto aleatorio solo para esta ejecución (desarrollo local)");
            byte[] aleatorio = new byte[64];
            new SecureRandom().nextBytes(aleatorio);
            return aleatorio;
        }
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < MIN_BYTES_SECRETO) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos " + MIN_BYTES_SECRETO + " caracteres");
        }
        if (HASH_SECRETO_FILTRADO.equals(sha256(bytes))) {
            throw new IllegalStateException("JWT_SECRET es el secreto antiguo publicado en el repositorio: genera uno nuevo");
        }
        return bytes;
    }

    private static String sha256(byte[] datos) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(datos));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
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
