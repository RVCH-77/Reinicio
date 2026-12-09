-- Base de datos del demo Reinicio
-- Ejecuta este archivo una sola vez:  mysql -u root -p < database.sql

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS reinicio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE reinicio;

-- Planes de suscripción. "nivel" define qué ve cada uno: un plan ve todo lo de su nivel o menor.
CREATE TABLE IF NOT EXISTS planes (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  clave          VARCHAR(20)  NOT NULL UNIQUE,
  nombre         VARCHAR(60)  NOT NULL,
  nivel          TINYINT      NOT NULL,
  precio_mensual DECIMAL(10,2) NOT NULL,
  precio_anual   DECIMAL(10,2) NOT NULL,
  beneficios     TEXT          NOT NULL   -- un beneficio por renglón
);

CREATE TABLE IF NOT EXISTS categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  slug   VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(60) NOT NULL,
  orden  INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS videos (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  titulo         VARCHAR(150) NOT NULL,
  descripcion    TEXT         NOT NULL,
  categoria_id   INT          NOT NULL,
  plan_id        INT          NOT NULL,
  archivo        VARCHAR(255) NOT NULL,      -- nombre del archivo en uploads/videos
  miniatura      VARCHAR(255) NULL,          -- nombre del archivo en uploads/miniaturas
  duracion_seg   INT          NOT NULL DEFAULT 0,
  publicado      TINYINT(1)   NOT NULL DEFAULT 0,
  publicado_en   DATETIME     NULL,          -- se llena la primera vez que se publica
  creado_en      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_videos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  CONSTRAINT fk_videos_plan      FOREIGN KEY (plan_id)      REFERENCES planes(id),
  INDEX idx_videos_publicado (publicado, publicado_en)
);

INSERT IGNORE INTO planes (clave, nombre, nivel, precio_mensual, precio_anual, beneficios) VALUES
  ('estandar', 'Plan estándar', 1, 149, 1490, 'Cursos del plan estándar\nCalidad HD\n1 dispositivo a la vez'),
  ('plus',     'Plan plus',     2, 249, 2490, 'Todo lo del estándar\nCursos del plan plus\nDescargas sin conexión\n2 dispositivos a la vez'),
  ('premium',  'Plan premium',  3, 399, 3990, 'Todos los cursos\nMaterial descargable\nConstancia al terminar\n4 dispositivos a la vez');

INSERT IGNORE INTO categorias (slug, nombre, orden) VALUES
  ('juridico', 'Jurídico', 1),
  ('cuerpo', 'Cuerpo', 2),
  ('mente', 'Mente', 3),
  ('finanzas', 'Finanzas', 4),
  ('proyecto-de-vida', 'Proyecto de vida', 5),
  ('yo', 'Yo', 6);