package cl.duoc.portafolio;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pruebas de endurecimiento: fuerza bruta, JWT, roles, validación de entrada y errores. */
class SeguridadAvanzadaTest extends ApiTestBase {

    private static final String SIN_DETALLE = "{\"error\":\"Debes iniciar sesión\"}";

    // ===================== Fuerza bruta y anti-spam =====================

    @Test
    void sextoIntentoDeLoginFallidoDevuelve429() throws Exception {
        RequestPostProcessor ip = ipUnica();
        String body = "{\"username\":\"" + nombreUnico("atacado") + "\",\"password\":\"incorrecta\"}";
        for (int i = 1; i <= 5; i++) {
            mvc.perform(post("/api/auth/login").with(ip).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").with(ip).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"));
    }

    @Test
    void usuarioBloqueadoNoEntraNiConLaClaveCorrectaNiCambiandoDeIp() throws Exception {
        String usuario = nombreUnico("victima");
        registrar(usuario, "clave-segura-123");
        for (int i = 1; i <= 5; i++) {
            mvc.perform(post("/api/auth/login").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                            .content("{\"username\":\"" + usuario + "\",\"password\":\"mala-" + i + "\"}"))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + usuario + "\",\"password\":\"clave-segura-123\"}"))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void registroLimitadoPorIp() throws Exception {
        RequestPostProcessor ip = ipUnica();
        for (int i = 1; i <= 10; i++) {
            mvc.perform(post("/api/auth/register").with(ip).contentType(MediaType.APPLICATION_JSON)
                            .content("{\"username\":\"" + nombreUnico("spam") + "\",\"password\":\"clave-segura-123\"}"))
                    .andExpect(status().isCreated());
        }
        mvc.perform(post("/api/auth/register").with(ip).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + nombreUnico("spam") + "\",\"password\":\"clave-segura-123\"}"))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void mensajesDeContactoLimitadosPorIp() throws Exception {
        RequestPostProcessor ip = ipUnica();
        String body = "{\"nombre\":\"Ana\",\"correo\":\"ana@correo.cl\",\"mensaje\":\"Hola\"}";
        for (int i = 1; i <= 5; i++) {
            mvc.perform(post("/api/mensajes").with(ip).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isCreated());
        }
        mvc.perform(post("/api/mensajes").with(ip).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isTooManyRequests());
    }

    // ===================== Roles y tokens =====================

    @Test
    void sinTokenUnEndpointAdminDevuelve401SinDetalles() throws Exception {
        mvc.perform(get("/api/usuarios"))
                .andExpect(status().isUnauthorized())
                .andExpect(r -> assertThat(r.getResponse().getContentAsString()).isEqualTo(SIN_DETALLE));
    }

    @Test
    void userNoPuedeUsarEndpointsAdmin() throws Exception {
        String token = login("user", "1234");
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/noticias").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"titulo\":\"x\",\"contenido\":\"y\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void tokenExpiradoDevuelve401SinDetalles() throws Exception {
        Long uid = idDe(login("admin", "1234"));
        String token = token(uid, "admin", "ADMIN", Instant.now().minusSeconds(7200), Instant.now().minusSeconds(60),
                SECRETO_PRUEBAS);
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(r -> assertThat(r.getResponse().getContentAsString()).isEqualTo(SIN_DETALLE));
    }

    @Test
    void tokenManipuladoParaSubirseElRolDevuelve401() throws Exception {
        String token = login("user", "1234");
        String[] partes = token.split("\\.");
        String payload = new String(Base64.getUrlDecoder().decode(partes[1]), StandardCharsets.UTF_8)
                .replace("\"rol\":\"USER\"", "\"rol\":\"ADMIN\"");
        String manipulado = partes[0] + "."
                + Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8))
                + "." + partes[2];
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + manipulado))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenFirmadoConOtraClaveDevuelve401() throws Exception {
        Long uid = idDe(login("admin", "1234"));
        String falso = token(uid, "admin", "ADMIN", Instant.now(), Instant.now().plusSeconds(3600),
                "otra-clave-que-no-es-la-del-servidor-1234567890");
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + falso))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void elRolSeLeeDeLaBdYNoDelToken() throws Exception {
        String usuario = nombreUnico("ascendido");
        registrar(usuario, "clave-segura-123");
        String admin = login("admin", "1234");
        Long id = idDe(login(usuario, "clave-segura-123"));

        mvc.perform(put("/api/usuarios/" + id + "/rol").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"ADMIN\"}"))
                .andExpect(status().isOk());
        String tokenDeAdmin = login(usuario, "clave-segura-123"); // token que dice rol ADMIN
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenDeAdmin))
                .andExpect(status().isOk());

        mvc.perform(put("/api/usuarios/" + id + "/rol").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"USER\"}"))
                .andExpect(status().isOk());
        // El mismo token sigue diciendo ADMIN, pero la BD ya dice USER
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenDeAdmin))
                .andExpect(status().isForbidden());
    }

    @Test
    void refreshNoRenuevaSesionesDeMasDe8Horas() throws Exception {
        Long uid = idDe(login("user", "1234"));
        Instant inicio = Instant.now().minusSeconds(9 * 3600);
        String viejo = token(uid, "user", "USER", inicio, Instant.now().plusSeconds(600), SECRETO_PRUEBAS);
        mvc.perform(post("/api/auth/refresh").header("Authorization", "Bearer " + viejo))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshConservaLaHoraDelLoginOriginal() throws Exception {
        String token = login("user", "1234");
        String body = mvc.perform(post("/api/auth/refresh").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(claims(extraer(body, "token")).get("auth_time", Long.class))
                .isEqualTo(claims(token).get("auth_time", Long.class));
    }

    // ===================== Validación de entrada =====================

    @Test
    void registerIgnoraElRolEnviadoPorElCliente() throws Exception {
        mvc.perform(post("/api/auth/register").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + nombreUnico("colado") + "\",\"password\":\"clave-segura-123\","
                                + "\"rol\":\"ADMIN\",\"id\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value("USER"));
    }

    @Test
    void registerExigeClaveDeAlMenos8Caracteres() throws Exception {
        mvc.perform(post("/api/auth/register").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + nombreUnico("corto") + "\",\"password\":\"1234567\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void proyectoRechazaUrlsJavascriptYData() throws Exception {
        String admin = login("admin", "1234");
        mvc.perform(post("/api/proyectos").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"XSS\",\"link\":\"javascript:alert(1)\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("link")));
        mvc.perform(post("/api/proyectos").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"XSS\",\"imagen\":\"data:image/svg+xml;base64,PHN2Zz4=\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("imagen")));
        mvc.perform(post("/api/proyectos").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Ok\",\"link\":\"https://github.com/ejemplo\",\"imagen\":\"\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.link").value("https://github.com/ejemplo"));
    }

    @Test
    void noticiaIgnoraIdYAutorEnviadosPorElCliente() throws Exception {
        String admin = login("admin", "1234");
        mvc.perform(post("/api/noticias").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":999,\"titulo\":\"T\",\"contenido\":\"C\",\"autor\":\"otro\",\"fecha\":\"2000-01-01\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.autor").value("admin"))
                .andExpect(jsonPath("$.id").value(not(999)));
    }

    // ===================== Errores, cabeceras y CORS =====================

    @Test
    void erroresNoExponenTrazasNiClases() throws Exception {
        String admin = login("admin", "1234");
        String[] respuestas = {
            mvc.perform(post("/api/auth/login").with(ipUnica()).contentType(MediaType.APPLICATION_JSON).content("{malo"))
                    .andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString(),
            mvc.perform(get("/api/noticias/abc"))
                    .andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString(),
            mvc.perform(put("/api/usuarios/2/rol").header("Authorization", "Bearer " + admin)
                            .contentType(MediaType.APPLICATION_JSON).content("{\"rol\":\"SUPERADMIN\"}"))
                    .andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString(),
            mvc.perform(post("/api/noticias").header("Authorization", "Bearer " + admin)
                            .contentType(MediaType.TEXT_PLAIN).content("hola"))
                    .andExpect(status().isUnsupportedMediaType()).andReturn().getResponse().getContentAsString(),
        };
        for (String r : respuestas) {
            assertThat(r).startsWith("{\"error\":")
                    .doesNotContain("Exception", "at cl.", "org.", "java.", "com.fasterxml", "trace", "SQL");
        }
    }

    @Test
    void respuestasIncluyenCabecerasDeSeguridad() throws Exception {
        mvc.perform(post("/api/auth/login").with(ipUnica()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"1234\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Referrer-Policy", "strict-origin-when-cross-origin"))
                .andExpect(header().string("Cache-Control", containsString("no-store")));
    }

    @Test
    void corsSoloPermiteCabecerasNecesarias() throws Exception {
        mvc.perform(options("/api/noticias").header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type"))
                .andExpect(status().isOk());
        mvc.perform(options("/api/noticias").header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "X-Inventada"))
                .andExpect(status().isForbidden());
        mvc.perform(options("/api/noticias").header("Origin", "https://sitio-malicioso.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }

    // ===================== Utilidades =====================

    private Long idDe(String token) throws Exception {
        String body = mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return Long.valueOf(extraer(body, "id"));
    }

    private static String token(Long uid, String username, String rol, Instant inicio, Instant expira, String secreto) {
        return Jwts.builder()
                .subject(username)
                .claim("uid", uid)
                .claim("rol", rol)
                .claim("auth_time", inicio.getEpochSecond())
                .issuedAt(Date.from(inicio))
                .expiration(Date.from(expira))
                .signWith(Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    private static Claims claims(String token) {
        return Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRETO_PRUEBAS.getBytes(StandardCharsets.UTF_8)))
                .build().parseSignedClaims(token).getPayload();
    }
}
