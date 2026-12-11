package cl.duoc.portafolio.security;

import cl.duoc.portafolio.exception.DemasiadosIntentosException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Protección contra fuerza bruta y spam, en memoria (sin dependencias externas).
 *
 * - Login: cuenta los FALLOS por usuario y por IP. Al llegar al máximo, se bloquea
 *   (respuesta 429) durante el tiempo de bloqueo, aunque la contraseña sea correcta.
 *   Un login correcto limpia el contador del usuario (no el de la IP, para que un
 *   atacante no pueda "resetear" su IP entrando con su propia cuenta).
 * - Registro y mensajes de contacto (públicos): máximo N peticiones por IP en una ventana.
 *
 * Los contadores viven en memoria: se pierden al reiniciar y no se comparten entre
 * instancias (suficiente para una sola EC2; Nginx agrega un segundo límite por IP).
 */
@Component
public class LimitadorIntentos {
    private static final int LIMPIAR_SOBRE = 10_000;

    private final Map<String, Ventana> ventanas = new ConcurrentHashMap<>();

    private final int maxFallosUsuario;
    private final int maxFallosIp;
    private final long bloqueoLoginMs;
    private final int maxRegistrosIp;
    private final long ventanaRegistroMs;
    private final int maxMensajesIp;
    private final long ventanaMensajesMs;

    public LimitadorIntentos(
            @Value("${app.seguridad.login.max-fallos-usuario:5}") int maxFallosUsuario,
            @Value("${app.seguridad.login.max-fallos-ip:20}") int maxFallosIp,
            @Value("${app.seguridad.login.bloqueo-minutos:15}") long bloqueoMinutos,
            @Value("${app.seguridad.registro.max-por-ip:10}") int maxRegistrosIp,
            @Value("${app.seguridad.registro.ventana-minutos:60}") long ventanaRegistroMinutos,
            @Value("${app.seguridad.mensajes.max-por-ip:5}") int maxMensajesIp,
            @Value("${app.seguridad.mensajes.ventana-minutos:10}") long ventanaMensajesMinutos) {
        this.maxFallosUsuario = maxFallosUsuario;
        this.maxFallosIp = maxFallosIp;
        this.bloqueoLoginMs = bloqueoMinutos * 60_000;
        this.maxRegistrosIp = maxRegistrosIp;
        this.ventanaRegistroMs = ventanaRegistroMinutos * 60_000;
        this.maxMensajesIp = maxMensajesIp;
        this.ventanaMensajesMs = ventanaMensajesMinutos * 60_000;
    }

    // ---------------- Login ----------------

    /** Lanza 429 si el usuario o la IP están bloqueados por demasiados fallos. */
    public void verificarLogin(String ip, String username) {
        long espera = Math.max(esperaMs(claveUsuario(username)), esperaMs("login-ip:" + ip));
        if (espera > 0) throw new DemasiadosIntentosException(espera / 1000);
    }

    public void falloLogin(String ip, String username) {
        sumar(claveUsuario(username), maxFallosUsuario, bloqueoLoginMs);
        sumar("login-ip:" + ip, maxFallosIp, bloqueoLoginMs);
    }

    public void exitoLogin(String username) {
        ventanas.remove(claveUsuario(username));
    }

    // ---------------- Endpoints públicos (anti-spam) ----------------

    public void consumirRegistro(String ip) {
        consumir("registro-ip:" + ip, maxRegistrosIp, ventanaRegistroMs);
    }

    public void consumirMensaje(String ip) {
        consumir("mensaje-ip:" + ip, maxMensajesIp, ventanaMensajesMs);
    }

    // ---------------- Implementación ----------------

    private void consumir(String clave, int max, long ventanaMs) {
        long espera = esperaMs(clave);
        if (espera > 0) throw new DemasiadosIntentosException(espera / 1000);
        sumar(clave, max, ventanaMs);
    }

    private static String claveUsuario(String username) {
        return "login-user:" + (username == null ? "" : username.trim().toLowerCase(Locale.ROOT));
    }

    /** Milisegundos que faltan para desbloquear la clave (0 si no está bloqueada). */
    private long esperaMs(String clave) {
        Ventana v = ventanas.get(clave);
        return v == null ? 0 : Math.max(0, v.bloqueadoHasta - System.currentTimeMillis());
    }

    /** Suma un evento; al llegar al máximo la clave queda bloqueada durante {@code duracionMs}. */
    private void sumar(String clave, int max, long duracionMs) {
        long ahora = System.currentTimeMillis();
        ventanas.compute(clave, (k, v) -> {
            if (v == null || v.vencida(ahora, duracionMs)) v = new Ventana(ahora);
            v.cuenta++;
            if (v.cuenta >= max) v.bloqueadoHasta = ahora + duracionMs;
            return v;
        });
        if (ventanas.size() > LIMPIAR_SOBRE) {
            ventanas.entrySet().removeIf(e -> e.getValue().vencida(ahora, Math.max(bloqueoLoginMs,
                    Math.max(ventanaRegistroMs, ventanaMensajesMs))));
        }
    }

    private static final class Ventana {
        final long inicio;
        int cuenta;
        long bloqueadoHasta;

        Ventana(long inicio) { this.inicio = inicio; }

        boolean vencida(long ahora, long duracionMs) {
            return ahora >= bloqueadoHasta && ahora - inicio >= duracionMs;
        }
    }
}
