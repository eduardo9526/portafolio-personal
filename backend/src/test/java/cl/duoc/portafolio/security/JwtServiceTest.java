package cl.duoc.portafolio.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/** Pruebas unitarias de JwtService (sin levantar Spring). */
class JwtServiceTest {

    private static final String SECRETO = "clave-de-prueba-unitaria-con-mas-de-32-caracteres";

    @Test
    void sinSecretoNoArrancaYExplicaComoConfigurarlo() {
        IllegalStateException e = assertThrows(IllegalStateException.class, () -> new JwtService("", 3600000));
        assertTrue(e.getMessage().contains("JWT_SECRET"));
    }

    @Test
    void secretoCortoEsRechazado() {
        assertThrows(IllegalStateException.class, () -> new JwtService("corta", 3600000));
    }

    @Test
    void generaYLeeUnTokenConUsuarioYRol() {
        JwtService jwt = new JwtService(SECRETO, 3600000);
        Claims claims = jwt.leerToken(jwt.generarToken("ana", "USER"));
        assertEquals("ana", claims.getSubject());
        assertEquals("USER", claims.get("rol", String.class));
    }

    @Test
    void tokenFirmadoConOtraClaveEsRechazado() {
        String token = new JwtService("otra-clave-distinta-tambien-de-32-caracteres", 3600000).generarToken("ana", "ADMIN");
        JwtService jwt = new JwtService(SECRETO, 3600000);
        assertThrows(JwtException.class, () -> jwt.leerToken(token));
    }

    @Test
    void tokenExpiradoEsRechazado() {
        JwtService jwt = new JwtService(SECRETO, -1000); // ya nace vencido
        String token = jwt.generarToken("ana", "USER");
        assertThrows(JwtException.class, () -> jwt.leerToken(token));
    }
}
