package cl.duoc.portafolio;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** CRUD completo (crear, leer, actualizar, eliminar) de noticias, proyectos y mensajes. */
class CrudApiTest extends ApiTestBase {

    @Test
    void crudDeNoticias() throws Exception {
        String admin = tokenAdmin();

        // CREATE -> 201, la fecha y el autor los pone el servidor
        String creada = mvc.perform(conToken(post("/api/noticias"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Noticia de prueba\",\"contenido\":\"Contenido de la prueba CRUD\",\"categoria\":\"Deportes\",\"autor\":\"falso\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.autor").value("admin"))
                .andExpect(jsonPath("$.fecha").exists())
                .andReturn().getResponse().getContentAsString();
        int id = leer(creada, "$.id");

        // READ (público, sin token)
        mvc.perform(get("/api/noticias/" + id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Noticia de prueba"));
        mvc.perform(get("/api/noticias").param("categoria", "Deportes")).andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", hasItem(id)));
        mvc.perform(get("/api/noticias/categorias")).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasItem("Deportes")));

        // UPDATE
        mvc.perform(conToken(put("/api/noticias/" + id), admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Noticia editada\",\"contenido\":\"Contenido actualizado en la prueba\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Noticia editada"))
                .andExpect(jsonPath("$.categoria").value("General")); // sin categoría -> General

        // DELETE -> 204 y luego 404
        mvc.perform(conToken(delete("/api/noticias/" + id), admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/noticias/" + id)).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Noticia no encontrada"));
    }

    @Test
    void crudDeProyectos() throws Exception {
        String admin = tokenAdmin();
        String creado = mvc.perform(conToken(post("/api/proyectos"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Proyecto CRUD\",\"tecnologias\":[\"Java\",\"React\"],\"link\":\"https://github.com/x\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tecnologias.length()").value(2))
                .andReturn().getResponse().getContentAsString();
        int id = leer(creado, "$.id");

        mvc.perform(get("/api/proyectos/" + id)).andExpect(status().isOk());
        mvc.perform(get("/api/proyectos")).andExpect(status().isOk()).andExpect(jsonPath("$[*].id", hasItem(id)));

        mvc.perform(conToken(put("/api/proyectos/" + id), admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Proyecto editado\",\"tecnologias\":[\"Spring Boot\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tecnologias[0]").value("Spring Boot"));

        mvc.perform(conToken(delete("/api/proyectos/" + id), admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/proyectos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void mensajesAnonimosYDeUsuario() throws Exception {
        String admin = tokenAdmin();
        String user = tokenUser();
        String cuerpo = "{\"nombre\":\"Ana\",\"correo\":\"ana@correo.cl\",\"mensaje\":\"Mensaje de prueba CRUD\"}";

        // Anónimo: se guarda sin autor
        mvc.perform(post("/api/mensajes").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.autor").doesNotExist());

        // Con sesión de USER: queda asociado y aparece en "mis mensajes"
        String creado = mvc.perform(conToken(post("/api/mensajes"), user).contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.autor").value("user"))
                .andReturn().getResponse().getContentAsString();
        int id = leer(creado, "$.id");
        mvc.perform(conToken(get("/api/mensajes/mios"), user)).andExpect(jsonPath("$[*].id", hasItem(id)));

        // El ADMIN los lista y elimina
        mvc.perform(conToken(get("/api/mensajes"), admin)).andExpect(status().isOk()).andExpect(jsonPath("$[*].id", hasItem(id)));
        mvc.perform(conToken(delete("/api/mensajes/" + id), admin)).andExpect(status().isNoContent());
    }
}
