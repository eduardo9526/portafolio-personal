package cl.duoc.portafolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

/**
 * Se excluye UserDetailsServiceAutoConfiguration: la autenticación es solo por JWT,
 * así Spring no crea un usuario "user" en memoria con una clave generada en el log.
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class PortafolioApplication {
    public static void main(String[] args) {
        SpringApplication.run(PortafolioApplication.class, args);
    }
}
