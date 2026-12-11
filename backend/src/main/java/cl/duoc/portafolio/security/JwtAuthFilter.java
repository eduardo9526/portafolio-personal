package cl.duoc.portafolio.security;

import cl.duoc.portafolio.model.Usuario;
import cl.duoc.portafolio.repository.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * Se ejecuta en CADA petición, antes de llegar al controller:
 * 1. Lee el header "Authorization: Bearer <token>".
 * 2. Verifica la firma y la expiración del JWT.
 * 3. Busca al usuario en la BD: debe existir y tener el mismo id que dice el token
 *    (si fue eliminado o recreado, el token deja de servir).
 * 4. Registra al usuario en el SecurityContext con el rol ACTUAL de la BD
 *    (si un ADMIN pasa a USER, sus tokens anteriores ya no dan permisos de ADMIN).
 * Si no hay token o es inválido, la petición sigue como anónima y SecurityConfig decide:
 * los endpoints protegidos responden 401 con un mensaje genérico (sin detalles del error).
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UsuarioRepository usuarios;

    public JwtAuthFilter(JwtService jwtService, UsuarioRepository usuarios) {
        this.jwtService = jwtService;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = jwtService.leerToken(header.substring(7).trim());
                Long uid = numero(claims.get(JwtService.CLAIM_UID));
                Optional<Usuario> usuario = Optional.ofNullable(claims.getSubject())
                        .flatMap(usuarios::findByUsername)
                        .filter(u -> uid != null && uid.equals(u.getId()));
                if (usuario.isPresent()) {
                    Usuario u = usuario.get();
                    Long authTime = numero(claims.get(JwtService.CLAIM_AUTH_TIME));
                    var auth = new UsernamePasswordAuthenticationToken(u.getUsername(), null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + u.getRol().name())));
                    auth.setDetails(new SesionJwt(u.getId(),
                            authTime == null ? null : Instant.ofEpochSecond(authTime)));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } else {
                    SecurityContextHolder.clearContext(); // usuario eliminado o token de otro usuario
                }
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext(); // token inválido o expirado -> queda sin autenticar
            }
        }
        chain.doFilter(request, response);
    }

    private static Long numero(Object valor) {
        return valor instanceof Number n ? n.longValue() : null;
    }
}
