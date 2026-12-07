package cl.duoc.portafolio.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.ArrayList;
import java.util.List;

/** Tabla "proyectos" + tabla hija "proyecto_tecnologias" (relación 1 a N). */
@Entity
@Table(name = "proyectos")
public class Proyecto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "el título es obligatorio")
    @Size(min = 3, max = 150, message = "debe tener entre 3 y 150 caracteres")
    @Column(nullable = false, length = 150)
    private String titulo;

    @Size(max = 2000, message = "máximo 2000 caracteres")
    @Column(length = 2000)
    private String descripcion;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "proyecto_tecnologias", joinColumns = @JoinColumn(name = "proyecto_id"))
    @Column(name = "tecnologia", length = 50)
    private List<@Size(max = 50, message = "cada tecnología puede tener máximo 50 caracteres") String> tecnologias = new ArrayList<>();

    @Size(max = 1000, message = "máximo 1000 caracteres")
    @Pattern(regexp = "^$|^https?://\\S+$", message = "debe comenzar con http:// o https://")
    @Column(length = 1000)
    private String imagen;

    @Size(max = 1000, message = "máximo 1000 caracteres")
    @Pattern(regexp = "^$|^https?://\\S+$", message = "debe comenzar con http:// o https://")
    @Column(length = 1000)
    private String link;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public List<String> getTecnologias() { return tecnologias; }
    public void setTecnologias(List<String> tecnologias) {
        this.tecnologias = tecnologias == null ? new ArrayList<>() : new ArrayList<>(tecnologias);
    }
    public String getImagen() { return imagen; }
    public void setImagen(String imagen) { this.imagen = imagen; }
    public String getLink() { return link; }
    public void setLink(String link) { this.link = link; }
}
