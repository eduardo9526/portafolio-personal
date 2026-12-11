package cl.duoc.portafolio;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pruebas básicas de la API (usa H2 en memoria, no necesita Laragon). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class SeguridadApiTest extends ApiTestBase {

    @Autowired
    MockMvc mvc;

    @Test
    void listarNoticiasEsPublico() throws Exception {
        mvc.perform(get("/api/noticias")).andExpect(status().isOk());
    }

    @Test
    void loginCorrectoDevuelve200() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"1234\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void refreshConTokenDevuelve200() throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"user\",\"password\":\"1234\"}"))
                .andReturn().getResponse().getContentAsString();
        String token = body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
        mvc.perform(post("/api/auth/refresh").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void refreshSinTokenDevuelve401() throws Exception {
        mvc.perform(post("/api/auth/refresh")).andExpect(status().isUnauthorized());
    }

    @Test
    void crearNoticiaSinTokenDevuelve401() throws Exception {
        mvc.perform(post("/api/noticias").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Test\",\"contenido\":\"Contenido\"}"))
                .andExpect(status().isUnauthorized());
    }
}
