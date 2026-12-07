-- =====================================================================
--  Base de datos del Portafolio Personal  ·  MySQL (Laragon)
--  Cómo usarlo en Laragon:
--    1. Abre Laragon y presiona "Iniciar todo" (Start All).
--    2. Botón "Base de datos" (HeidiSQL) → conexión localhost, usuario root, sin contraseña.
--    3. Archivo → Ejecutar archivo SQL... → selecciona este archivo.
--  (Opcional: si no lo ejecutas, el backend crea la BD y las tablas solo al arrancar.)
--
--  Los usuarios admin/1234 y user/1234 los crea el backend al iniciar (DataLoader),
--  porque las contraseñas deben quedar con hash BCrypt generado por Spring Security.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS portafolio_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE portafolio_db;

-- ---------------------------------------------------------------------
-- usuarios: credenciales y rol (ADMIN / USER)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  username        VARCHAR(50)  NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL COMMENT 'Hash BCrypt, nunca texto plano',
  rol             ENUM('ADMIN','USER') NOT NULL,
  fecha_registro  DATETIME(6)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- noticias: publicaciones del blog
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS noticias (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  titulo     VARCHAR(150)  NOT NULL,
  contenido  VARCHAR(4000) NOT NULL,
  categoria  VARCHAR(50),
  fecha      DATE,
  autor      VARCHAR(50) COMMENT 'username del ADMIN que la creó'
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- proyectos + proyecto_tecnologias (relación 1 a N)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS proyectos (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  titulo       VARCHAR(150) NOT NULL,
  descripcion  VARCHAR(2000),
  imagen       VARCHAR(1000),
  link         VARCHAR(1000)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS proyecto_tecnologias (
  proyecto_id  BIGINT NOT NULL,
  tecnologia   VARCHAR(50),
  CONSTRAINT fk_tecnologia_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- mensajes: formulario de contacto (usuario_id es NULL si fue anónimo)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mensajes (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100)  NOT NULL,
  correo      VARCHAR(150)  NOT NULL,
  mensaje     VARCHAR(4000) NOT NULL,
  fecha       DATE,
  usuario_id  BIGINT NULL,
  CONSTRAINT fk_mensaje_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Datos de ejemplo (solo si las tablas están vacías)
-- ---------------------------------------------------------------------
INSERT INTO noticias (titulo, contenido, categoria, fecha, autor)
SELECT * FROM (
  SELECT 'Certificación en Frontend JS Completada' AS titulo,
         'He finalizado con éxito el módulo avanzado de desarrollo React y pruebas unitarias.' AS contenido,
         'Tecnología' AS categoria, '2026-10-15' AS fecha, 'admin' AS autor
  UNION ALL
  SELECT 'Participación en Hackathon Duoc UC',
         'Presentamos una solución de software responsivo orientada a la accesibilidad e integración continua.',
         'Cultura', '2026-10-02', 'admin'
  UNION ALL
  SELECT 'Backend con Spring Boot y JWT',
         'Integré una API REST con Spring Boot, MySQL y autenticación con JWT y roles a este portafolio.',
         'Tecnología', '2026-11-20', 'admin'
) AS datos
WHERE NOT EXISTS (SELECT 1 FROM noticias);

INSERT INTO proyectos (titulo, descripcion, imagen, link)
SELECT * FROM (
  SELECT 'Sistema de Gestión Académica' AS titulo,
         'Aplicación web para administración de notas y alumnos.' AS descripcion,
         'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=500' AS imagen,
         'https://github.com' AS link
  UNION ALL
  SELECT 'App de Monitoreo IoT',
         'Dashboard responsivo para visualización de métricas en tiempo real.',
         'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=500',
         'https://github.com'
  UNION ALL
  SELECT 'Portafolio Personal FullStack',
         'Este sitio: React + Spring Boot + MySQL (Laragon) con JWT y roles.',
         'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=500',
         'https://github.com'
) AS datos
WHERE NOT EXISTS (SELECT 1 FROM proyectos);

INSERT INTO proyecto_tecnologias (proyecto_id, tecnologia)
SELECT p.id, t.tecnologia
FROM proyectos p
JOIN (
  SELECT 'Sistema de Gestión Académica' AS titulo, 'React' AS tecnologia UNION ALL
  SELECT 'Sistema de Gestión Académica', 'Bootstrap' UNION ALL
  SELECT 'Sistema de Gestión Académica', 'Node.js' UNION ALL
  SELECT 'Sistema de Gestión Académica', 'Express' UNION ALL
  SELECT 'App de Monitoreo IoT', 'React' UNION ALL
  SELECT 'App de Monitoreo IoT', 'Bootstrap' UNION ALL
  SELECT 'App de Monitoreo IoT', 'Chart.js' UNION ALL
  SELECT 'Portafolio Personal FullStack', 'React' UNION ALL
  SELECT 'Portafolio Personal FullStack', 'Spring Boot' UNION ALL
  SELECT 'Portafolio Personal FullStack', 'MySQL' UNION ALL
  SELECT 'Portafolio Personal FullStack', 'JWT'
) AS t ON t.titulo = p.titulo
WHERE NOT EXISTS (SELECT 1 FROM proyecto_tecnologias);

-- Consultas útiles para mostrar en la presentación:
-- SELECT id, username, rol, fecha_registro FROM usuarios;
-- SELECT * FROM noticias ORDER BY fecha DESC;
-- SELECT m.id, m.nombre, m.mensaje, u.username FROM mensajes m LEFT JOIN usuarios u ON u.id = m.usuario_id;
