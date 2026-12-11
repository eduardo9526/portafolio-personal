package cl.duoc.portafolio.security;

import java.time.Instant;

/**
 * Datos del token que se guardan en la autenticación de cada petición.
 * @param usuarioId id del usuario en la BD (claim "uid")
 * @param inicioSesion momento del login original (claim "auth_time"); no cambia al renovar
 */
public record SesionJwt(Long usuarioId, Instant inicioSesion) {}
