package cl.duoc.portafolio.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Tabla "mensajes": formulario de contacto.
 * Si quien lo envía tiene sesión, el mensaje queda asociado a su usuario
 * (relación N a 1 con "usuarios", columna usuario_id), así el USER puede ver su historial.
 */
@Entity
@Table(name = "mensajes")
public class Mensaje {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "el nombre es obligatorio")
    @Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    @Column(nullable = false, length = 100)
    private String nombre;

    @NotBlank(message = "el correo es obligatorio")
    @Email(message = "correo no válido")
    @Pattern(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$", message = "correo no válido")
    @Size(max = 150, message = "máximo 150 caracteres")
    @Column(nullable = false, length = 150)
    private String correo;

    @NotBlank(message = "el mensaje es obligatorio")
    @Size(min = 10, max = 4000, message = "debe tener entre 10 y 4000 caracteres")
    @Column(nullable = false, length = 4000)
    private String mensaje;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private LocalDate fecha;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    /** Se expone en el JSON como "autor": username de quien lo envió o null si fue anónimo. */
    @JsonProperty("autor")
    public String getAutor() {
        return usuario != null ? usuario.getUsername() : null;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }
    public String getMensaje() { return mensaje; }
    public void setMensaje(String mensaje) { this.mensaje = mensaje; }
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    @JsonIgnore
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}
