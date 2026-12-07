package cl.duoc.portafolio;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * El backend aplica las MISMAS reglas que el frontend (validaciones.js):
 * si alguien se salta el formulario y llama directo a la API, recibe 400.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class ValidacionApiTest {

    @Autowired
    MockMvc mvc;

    private String tokenAdmin() throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"1234\"}"))
                .andReturn().getResponse().getContentAsString();
        return body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
    }

    @Test
    void registroConUsuarioConEspaciosDevuelve400() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"mi usuario\",\"password\":\"clave1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("username")));
    }

    @Test
    void registroConContrasenaCortaDevuelve400() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"nuevo\",\"password\":\"12\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void mensajeConCorreoSinDominioYTextoCortoDevuelve400() throws Exception {
        mvc.perform(post("/api/mensajes").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Ana\",\"correo\":\"ana@correo\",\"mensaje\":\"Hola\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("correo")))
                .andExpect(jsonPath("$.error", containsString("mensaje")));
    }

    @Test
    void mensajeValidoDevuelve201() throws Exception {
        mvc.perform(post("/api/mensajes").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Ana\",\"correo\":\"ana@correo.cl\",\"mensaje\":\"Hola, me interesa tu trabajo.\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void noticiaConTituloCortoDevuelve400() throws Exception {
        mvc.perform(post("/api/noticias").header("Authorization", "Bearer " + tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Hola\",\"contenido\":\"Contenido de prueba suficiente\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("titulo")));
    }

    @Test
    void proyectoConUrlInvalidaDevuelve400() throws Exception {
        mvc.perform(post("/api/proyectos").header("Authorization", "Bearer " + tokenAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Mi API\",\"imagen\":\"foto.jpg\",\"tecnologias\":[\"Java\"]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("imagen")));
    }
}
