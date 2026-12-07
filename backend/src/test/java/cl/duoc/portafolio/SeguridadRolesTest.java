package cl.duoc.portafolio;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Autenticación y autorización:
 *  - 401: no hay token o es inválido/expirado, o el usuario ya no existe.
 *  - 403: hay token válido, pero el rol no tiene permiso.
 *  - Los permisos se toman del rol ACTUAL en la BD (degradar o eliminar surte efecto al instante).
 */
class SeguridadRolesTest extends ApiTestBase {

    // ----------------------------- 401 -----------------------------

    @Test
    void rutasProtegidasSinTokenDevuelven401() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/mensajes/mios")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/proyectos/1")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error", containsString("iniciar sesión")));
    }

    @Test
    void tokenAlteradoDevuelve401() throws Exception {
        String token = tokenUser();
        String alterado = token.substring(0, token.length() - 3) + "abc"; // firma inválida
        mvc.perform(conToken(get("/api/auth/me"), alterado)).andExpect(status().isUnauthorized());
    }

    @Test
    void loginConClaveIncorrectaDevuelve401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Usuario o contraseña incorrectos"));
    }

    // ----------------------------- 403 -----------------------------

    @Test
    void userNoPuedeUsarFuncionesDeAdmin() throws Exception {
        String token = tokenUser();
        mvc.perform(conToken(post("/api/noticias"), token).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Noticia de un USER\",\"contenido\":\"No debería poder crearla\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(conToken(delete("/api/proyectos/1"), token)).andExpect(status().isForbidden());
        mvc.perform(conToken(get("/api/usuarios"), token)).andExpect(status().isForbidden());
        mvc.perform(conToken(get("/api/mensajes"), token)).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error", containsString("permisos")));
    }

    // ----------------------------- Roles -----------------------------

    @Test
    void userSiPuedeVerSuPerfilYSusMensajes() throws Exception {
        String token = tokenUser();
        mvc.perform(conToken(get("/api/auth/me"), token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("user"))
                .andExpect(jsonPath("$.rol").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(conToken(get("/api/mensajes/mios"), token)).andExpect(status().isOk());
    }

    @Test
    void adminPuedeListarUsuariosSinContrasenas() throws Exception {
        mvc.perform(conToken(get("/api/usuarios"), tokenAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void elRegistroSiempreAsignaRolUser() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"intruso1\",\"password\":\"clave1\",\"rol\":\"ADMIN\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value("USER"));
    }

    @Test
    void registrarUnUsuarioExistenteDevuelve409() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"clave1\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void adminNoPuedeCambiarSuPropioRol() throws Exception {
        String admin = tokenAdmin();
        String usuarios = mvc.perform(conToken(get("/api/usuarios"), admin)).andReturn().getResponse().getContentAsString();
        List<Integer> ids = leer(usuarios, "$[?(@.username == 'admin')].id");
        mvc.perform(conToken(put("/api/usuarios/" + ids.get(0) + "/rol"), admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"USER\"}"))
                .andExpect(status().isBadRequest());
    }

    // ------------------- Pérdida inmediata de permisos -------------------

    /** Busca el id de un usuario por su nombre (vía la API de ADMIN). */
    private int idDe(String username, String tokenAdmin) throws Exception {
        String json = mvc.perform(conToken(get("/api/usuarios"), tokenAdmin)).andReturn().getResponse().getContentAsString();
        List<Integer> ids = leer(json, "$[?(@.username == '" + username + "')].id");
        return ids.get(0);
    }

    @Test
    void usuarioDegradadoPierdeElAccesoAdminAunqueSuTokenDigaAdmin() throws Exception {
        String admin = tokenAdmin();
        String tokenNuevo = registrarUsuarioNuevo("promo");
        String username = leer(mvc.perform(conToken(get("/api/auth/me"), tokenNuevo)).andReturn().getResponse().getContentAsString(), "$.username");
        int id = idDe(username, admin);

        // 1. Se le da rol ADMIN e inicia sesión: su token dice "rol: ADMIN"
        mvc.perform(conToken(put("/api/usuarios/" + id + "/rol"), admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"ADMIN\"}")).andExpect(status().isOk());
        String tokenComoAdmin = login(username, "clave1");
        mvc.perform(conToken(get("/api/usuarios"), tokenComoAdmin)).andExpect(status().isOk());

        // 2. Se le quita el rol: con el MISMO token ya no puede entrar (403 al instante)
        mvc.perform(conToken(put("/api/usuarios/" + id + "/rol"), admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"USER\"}")).andExpect(status().isOk());
        mvc.perform(conToken(get("/api/usuarios"), tokenComoAdmin)).andExpect(status().isForbidden());

        // 3. Al renovar el token recibe su rol real
        mvc.perform(conToken(post("/api/auth/refresh"), tokenComoAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("USER"));
    }

    @Test
    void usuarioEliminadoQuedaSinSesionAlInstante() throws Exception {
        String admin = tokenAdmin();
        String tokenNuevo = registrarUsuarioNuevo("borrar");
        String username = leer(mvc.perform(conToken(get("/api/auth/me"), tokenNuevo)).andReturn().getResponse().getContentAsString(), "$.username");

        mvc.perform(conToken(delete("/api/usuarios/" + idDe(username, admin)), admin)).andExpect(status().isNoContent());

        mvc.perform(conToken(get("/api/auth/me"), tokenNuevo)).andExpect(status().isUnauthorized());
        mvc.perform(conToken(post("/api/auth/refresh"), tokenNuevo)).andExpect(status().isUnauthorized());
    }
}
