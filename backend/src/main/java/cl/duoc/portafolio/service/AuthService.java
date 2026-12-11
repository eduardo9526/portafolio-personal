package cl.duoc.portafolio.service;

import cl.duoc.portafolio.dto.AuthResponse;
import cl.duoc.portafolio.dto.LoginRequest;
import cl.duoc.portafolio.dto.RegisterRequest;
import cl.duoc.portafolio.dto.UsuarioDTO;
import cl.duoc.portafolio.model.Rol;
import cl.duoc.portafolio.model.Usuario;
import cl.duoc.portafolio.repository.UsuarioRepository;
import cl.duoc.portafolio.security.JwtService;
import cl.duoc.portafolio.security.LimitadorIntentos;
import cl.duoc.portafolio.security.SesionJwt;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;

/**
 * Lógica de autenticación:
 * 1. Busca el usuario en la BD.
 * 2. Compara la contraseña con el hash BCrypt guardado.
 * 3. Si es correcta, genera un JWT firmado con el username y el rol.
 */
@Service
public class AuthService {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final LimitadorIntentos limitador;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt,
                       LimitadorIntentos limitador) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
        this.limitador = limitador;
    }

    /**
     * Protección contra fuerza bruta: tras varios fallos seguidos (por usuario o por IP)
     * se responde 429 durante el bloqueo, sin siquiera revisar la contraseña.
     */
    public AuthResponse login(LoginRequest req, String ip) {
        String username = req.username().trim();
        limitador.verificarLogin(ip, username);
        Usuario u = usuarios.findByUsername(username)
                .filter(x -> !superaLimiteBcrypt(req.password()) && encoder.matches(req.password(), x.getPassword()))
                .orElse(null);
        if (u == null) {
            limitador.falloLogin(ip, username);
            // mismo mensaje si falla el usuario o la clave: no revela qué usuarios existen
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos");
        }
        limitador.exitoLogin(username);
        return respuesta(u);
    }

    /** Regla de negocio: todo usuario que se registra desde la web recibe el rol USER (nunca ADMIN). */
    public AuthResponse registrar(RegisterRequest req, String ip) {
        limitador.consumirRegistro(ip);
        if (superaLimiteBcrypt(req.password())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "password: máximo 72 bytes (usa menos tildes o símbolos)");
        }
        String username = req.username().trim();
        if (usuarios.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El usuario ya existe");
        }
        Usuario u = usuarios.save(new Usuario(username, encoder.encode(req.password()), Rol.USER));
        return respuesta(u);
    }

    /** Datos del usuario dueño del token (GET /api/auth/me). */
    public UsuarioDTO perfil(String username) {
        return usuarios.findByUsername(username)
                .map(UsuarioDTO::de)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
    }

    /**
     * Renovación del token: el usuario envía su JWT aún vigente y recibe uno nuevo
     * con una nueva fecha de expiración. Se vuelve a leer el usuario de la BD para
     * tomar su rol actual (si el usuario fue eliminado, no se renueva).
     * Límite de vida total: el nuevo token conserva la hora del login original y no se
     * renueva si la sesión ya superó su duración máxima (por defecto 8 horas).
     */
    public AuthResponse renovar(String username, SesionJwt sesion) {
        if (sesion == null || jwt.sesionVencida(sesion.inicioSesion())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "La sesión alcanzó su duración máxima. Vuelve a iniciar sesión.");
        }
        Usuario u = usuarios.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        String token = jwt.generarToken(u.getId(), u.getUsername(), u.getRol().name(), sesion.inicioSesion());
        return new AuthResponse(token, u.getUsername(), u.getRol().name(), jwt.vidaRestanteMs(token));
    }

    /** BCrypt solo usa los primeros 72 bytes; Spring Security rechaza claves más largas. */
    private static boolean superaLimiteBcrypt(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    private AuthResponse respuesta(Usuario u) {
        String token = jwt.generarToken(u.getId(), u.getUsername(), u.getRol().name());
        return new AuthResponse(token, u.getUsername(), u.getRol().name(), jwt.vidaRestanteMs(token));
    }
}
