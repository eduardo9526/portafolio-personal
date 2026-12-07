package cl.duoc.portafolio.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Tabla "noticias": publicaciones del blog del portafolio. */
@Entity
@Table(name = "noticias")
public class Noticia {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "el título es obligatorio")
    @Size(min = 5, max = 150, message = "debe tener entre 5 y 150 caracteres")
    @Column(nullable = false, length = 150)
    private String titulo;

    @NotBlank(message = "el contenido es obligatorio")
    @Size(min = 10, max = 4000, message = "debe tener entre 10 y 4000 caracteres")
    @Column(nullable = false, length = 4000)
    private String contenido;

    @Size(max = 50, message = "máximo 50 caracteres")
    @Column(length = 50)
    private String categoria = "General";

    /** La define el servidor al crear (regla de negocio). */
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private LocalDate fecha;

    /** Usuario ADMIN que creó la noticia (se toma del token JWT, no del cliente). */
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    @Column(length = 50)
    private String autor;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getContenido() { return contenido; }
    public void setContenido(String contenido) { this.contenido = contenido; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }
}
