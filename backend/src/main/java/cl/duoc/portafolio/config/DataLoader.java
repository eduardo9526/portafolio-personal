package cl.duoc.portafolio.config;

import cl.duoc.portafolio.model.*;
import cl.duoc.portafolio.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

/**
 * Datos iniciales al arrancar (solo si las tablas están vacías):
 * usuarios admin (ADMIN) y user (USER) con contraseña BCrypt (por defecto 1234 en local; en producción vienen de ADMIN_PASSWORD / USER_PASSWORD), más contenido de ejemplo.
 */
@Configuration
public class DataLoader {
    private static final Logger log = LoggerFactory.getLogger(DataLoader.class);

    @Bean
    CommandLineRunner cargarDatos(UsuarioRepository usuarios, NoticiaRepository noticias,
                                  ProyectoRepository proyectos, PasswordEncoder encoder,
                                  @Value("${app.seed.admin-password}") String claveAdmin,
                                  @Value("${app.seed.user-password}") String claveUser) {
        return args -> {
            if (usuarios.count() == 0) {
                usuarios.save(new Usuario("admin", encoder.encode(claveAdmin), Rol.ADMIN));
                usuarios.save(new Usuario("user", encoder.encode(claveUser), Rol.USER));
                log.info(">> Usuarios iniciales creados: admin (ADMIN) y user (USER)");
            }
            if (noticias.count() == 0) {
                noticias.save(noticia("Certificación en Frontend JS Completada", "Tecnología",
                        "He finalizado con éxito el módulo avanzado de desarrollo React y pruebas unitarias.",
                        LocalDate.of(2026, 10, 15)));
                noticias.save(noticia("Participación en Hackathon Duoc UC", "Cultura",
                        "Presentamos una solución de software responsivo orientada a la accesibilidad e integración continua.",
                        LocalDate.of(2026, 10, 2)));
                noticias.save(noticia("Backend con Spring Boot y JWT", "Tecnología",
                        "Integré una API REST con Spring Boot, MySQL y autenticación con JWT y roles a este portafolio.",
                        LocalDate.of(2026, 11, 20)));
            }
            if (proyectos.count() == 0) {
                proyectos.save(proyecto("Sistema de Gestión Académica",
                        "Aplicación web para administración de notas y alumnos.",
                        List.of("React", "Bootstrap", "Node.js", "Express"),
                        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=500"));
                proyectos.save(proyecto("App de Monitoreo IoT",
                        "Dashboard responsivo para visualización de métricas en tiempo real.",
                        List.of("React", "Bootstrap", "Chart.js"),
                        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=500"));
                proyectos.save(proyecto("Portafolio Personal FullStack",
                        "Este sitio: React + Spring Boot + MySQL (Laragon) con JWT y roles.",
                        List.of("React", "Spring Boot", "MySQL", "JWT"),
                        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=500"));
            }
        };
    }

    private Noticia noticia(String titulo, String categoria, String contenido, LocalDate fecha) {
        Noticia n = new Noticia();
        n.setTitulo(titulo);
        n.setCategoria(categoria);
        n.setContenido(contenido);
        n.setFecha(fecha);
        n.setAutor("admin");
        return n;
    }

    private Proyecto proyecto(String titulo, String descripcion, List<String> tecnologias, String imagen) {
        Proyecto p = new Proyecto();
        p.setTitulo(titulo);
        p.setDescripcion(descripcion);
        p.setTecnologias(tecnologias);
        p.setImagen(imagen);
        p.setLink("https://github.com/Benjamin-Tapia");
        return p;
    }
}
