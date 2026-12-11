package cl.duoc.portafolio.config;

import cl.duoc.portafolio.security.JwtAuthFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/**
 * Seguridad de la API:
 * - STATELESS: el servidor no guarda sesión; cada petición trae su JWT.
 * - Reglas por URL y método HTTP (quién puede hacer qué).
 * - Errores 401 (no autenticado) y 403 (sin permiso) se responden en JSON, con mensaje genérico.
 * - Cabeceras de seguridad: nosniff, X-Frame-Options DENY, Referrer-Policy y
 *   Cache-Control no-store (las respuestas de la API, incluidas las de /api/auth/**, no se cachean).
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {
        http
            .csrf(csrf -> csrf.disable()) // API sin cookies de sesión -> CSRF no aplica
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(h -> h
                .contentTypeOptions(Customizer.withDefaults())       // X-Content-Type-Options: nosniff
                .frameOptions(f -> f.deny())                         // X-Frame-Options: DENY
                .referrerPolicy(r -> r.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                .cacheControl(Customizer.withDefaults()))            // Cache-Control: no-cache, no-store, ...
            .authorizeHttpRequests(a -> a
                // Documentación y preflight CORS
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // Autenticación
                .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/auth/refresh").authenticated()
                // Contenido público (solo lectura)
                .requestMatchers(HttpMethod.GET, "/api/noticias/**", "/api/proyectos/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/mensajes").permitAll()
                // Usuario registrado (USER o ADMIN)
                .requestMatchers(HttpMethod.GET, "/api/mensajes/mios").hasAnyRole("USER", "ADMIN")
                // Solo ADMIN: escribir noticias/proyectos, gestionar mensajes y usuarios
                .requestMatchers("/api/noticias/**", "/api/proyectos/**", "/api/mensajes/**", "/api/usuarios/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) ->
                    escribirError(res, 401, "Debes iniciar sesión"))
                .accessDeniedHandler((req, res, ex) ->
                    escribirError(res, 403, "No tienes permisos para realizar esta acción")))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private static void escribirError(HttpServletResponse res, int status, String mensaje) throws IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"error\":\"" + mensaje + "\"}");
    }

    /** Las contraseñas se guardan con hash BCrypt (nunca en texto plano). */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Permite que el frontend (otro puerto) llame a la API.
     * Solo los orígenes configurados, los métodos que usa la API y las cabeceras necesarias.
     */
    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.origins}") String origins) {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(o -> !o.isEmpty()).toList());
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        cfg.setAllowCredentials(false); // el token va en la cabecera Authorization, no en cookies
        cfg.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }
}
