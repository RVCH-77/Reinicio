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

CREATE TABLE IF NOT EXISTS usuarios_suscripciones (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre           VARCHAR(150) NOT NULL,
  edad             TINYINT UNSIGNED NULL,
  ciudad           VARCHAR(120) NULL,
  correo           VARCHAR(180) NOT NULL,
  password_hash    VARCHAR(255) NOT NULL,
  whatsapp         VARCHAR(30)  NULL,
  motivo           VARCHAR(150) NULL,
  canal_origen     VARCHAR(150) NULL,
  ocupacion        VARCHAR(150) NULL,
  plan_id          INT          NULL,
  modulos_elegidos TEXT         NULL,
  frecuencia       ENUM('mensual','anual') NOT NULL DEFAULT 'mensual',
  monto            DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estado           ENUM('pendiente','activa','cancelada','vencida') NOT NULL DEFAULT 'pendiente',
  openpay_customer_id     VARCHAR(80) NULL,
  openpay_subscription_id VARCHAR(80) NULL,
  openpay_status          VARCHAR(40) NULL,
  creado_en        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuarios_suscripciones_correo (correo),
  KEY idx_usuarios_suscripciones_plan (plan_id),
  CONSTRAINT fk_usuarios_suscripciones_plan FOREIGN KEY (plan_id) REFERENCES planes(id) ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT IGNORE INTO planes (clave, nombre, nivel, precio_mensual, precio_anual, beneficios) VALUES
  ('estandar', 'Plan estándar', 1, 50, 500, '1 módulo a tu elección\nCalidad HD\n1 dispositivo a la vez'),
  ('plus',     'Plan plus',     2, 100, 1000, 'Hasta 3 módulos a tu elección\nCalidad HD\n2 dispositivos a la vez'),
  ('premium',  'Plan premium',  3, 200, 2000, 'Todos los módulos\nMaterial descargable\nConstancia al terminar\n4 dispositivos a la vez');
  
  
INSERT IGNORE INTO categorias (slug, nombre, orden) VALUES
  ('juridico', 'Jurídico', 1),
  ('cuerpo', 'Cuerpo', 2),
  ('mente', 'Mente', 3),
  ('finanzas', 'Finanzas', 4),
  ('proyecto-de-vida', 'Proyecto de vida', 5),
  ('yo', 'Yo', 6);