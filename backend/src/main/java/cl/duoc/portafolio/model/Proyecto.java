package cl.duoc.portafolio.model;

import cl.duoc.portafolio.validation.UrlHttp;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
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
    @Size(max = 150)
    @Column(nullable = false, length = 150)
    private String titulo;

    @Size(max = 2000)
    @Column(length = 2000)
    private String descripcion;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "proyecto_tecnologias", joinColumns = @JoinColumn(name = "proyecto_id"))
    @Column(name = "tecnologia", length = 50)
    private List<String> tecnologias = new ArrayList<>();

    @Size(max = 1000)
    @UrlHttp
    @Column(length = 1000)
    private String imagen;

    @Size(max = 1000)
    @UrlHttp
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
