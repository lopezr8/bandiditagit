-- Fase 2 · Acceso a la cuenta. Se ejecuta a mano en MySQL (el backend no crea tablas):
--   mysql -u root bandida_lab < backend/sql/001-usuarios.sql
CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(60) NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
