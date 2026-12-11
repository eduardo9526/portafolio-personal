package cl.duoc.portafolio;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * Configuración común de las pruebas de la API (H2 en memoria, no necesita Laragon).
 * El secreto JWT se genera al azar en cada ejecución: así las pruebas pueden fabricar
 * tokens (expirados, manipulados...) sin dejar un secreto escrito en el repositorio.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
abstract class ApiTestBase {
    static final String SECRETO_PRUEBAS = "pruebas-" + UUID.randomUUID() + "-" + UUID.randomUUID();
    private static final AtomicInteger SECUENCIA = new AtomicInteger(1);

    @DynamicPropertySource
    static void propiedades(DynamicPropertyRegistry registry) {
        registry.add("app.jwt.secret", () -> SECRETO_PRUEBAS);
    }

    @Autowired
    protected MockMvc mvc;

    /** IP distinta para cada prueba: los límites de intentos no se mezclan entre pruebas. */
    static RequestPostProcessor ipUnica() {
        int n = SECUENCIA.getAndIncrement();
        String ip = "10.0." + (n / 250) + "." + (n % 250 + 1);
        return req -> { req.setRemoteAddr(ip); return req; };
    }

    static String nombreUnico(String prefijo) {
        return prefijo + SECUENCIA.getAndIncrement();
    }

    static String extraer(String json, String campo) {
        return json.replaceAll(".*\"" + campo + "\":\"?([^\",}]+)\"?.*", "$1");
    }

    String login(String username, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andReturn().getResponse().getContentAsString();
        return extraer(body, "token");
    }

    String registrar(String username, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/register").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andReturn().getResponse().getContentAsString();
        return extraer(body, "token");
    }
}
