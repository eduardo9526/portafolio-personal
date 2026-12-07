package cl.duoc.portafolio;

import com.jayway.jsonpath.JsonPath;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * Base común de las pruebas de la API: levanta Spring Boot con H2 en memoria
 * (perfil "h2", no necesita Laragon) y ofrece atajos para obtener tokens.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
abstract class ApiTestBase {

    @Autowired
    protected MockMvc mvc;

    /** Hace login y devuelve el JWT. */
    protected String login(String username, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    protected String tokenAdmin() throws Exception { return login("admin", "1234"); }

    protected String tokenUser() throws Exception { return login("user", "1234"); }

    /** Registra un usuario nuevo con nombre único (rol USER) y devuelve su token. */
    protected String registrarUsuarioNuevo(String prefijo) throws Exception {
        String username = prefijo + UUID.randomUUID().toString().substring(0, 8);
        String body = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"clave1\"}"))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    /** Agrega el header "Authorization: Bearer <token>" a una petición. */
    protected static MockHttpServletRequestBuilder conToken(MockHttpServletRequestBuilder req, String token) {
        return req.header("Authorization", "Bearer " + token);
    }

    /** Lee un valor del JSON de respuesta. Ej: leer(body, "$.id") */
    protected static <T> T leer(String json, String ruta) {
        return JsonPath.read(json, ruta);
    }
}
