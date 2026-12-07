package cl.duoc.portafolio.security;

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
import java.util.List;

/**
 * Se ejecuta en CADA petición, antes de llegar al controller:
 * 1. Lee el header "Authorization: Bearer <token>".
 * 2. Verifica la firma y la expiración del JWT.
 * 3. Busca al usuario en la BD y usa su rol ACTUAL (no el que quedó escrito en el token).
 *    Así, si un ADMIN degrada a alguien o lo elimina, pierde sus permisos de inmediato,
 *    sin esperar a que el token expire.
 * 4. Registra al usuario en el SecurityContext con su rol (ROLE_ADMIN o ROLE_USER).
 * Si no hay token, es inválido o el usuario ya no existe, la petición sigue como anónima
 * y SecurityConfig decide (401 si la ruta requiere sesión, 403 si falta el rol).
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
                Claims claims = jwtService.leerToken(header.substring(7));
                usuarios.findByUsername(claims.getSubject()).ifPresentOrElse(
                    usuario -> {
                        String rolActual = usuario.getRol().name(); // rol leído desde la BD
                        var auth = new UsernamePasswordAuthenticationToken(
                                usuario.getUsername(), null, List.of(new SimpleGrantedAuthority("ROLE_" + rolActual)));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    },
                    SecurityContextHolder::clearContext // usuario eliminado -> sin autenticar
                );
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext(); // token inválido o expirado -> queda sin autenticar
            }
        }
        chain.doFilter(request, response);
    }
}
