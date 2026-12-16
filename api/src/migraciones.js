import { db } from "./db.js";

const TABLAS = [
  [
    "usuarios_suscripciones",
    `CREATE TABLE IF NOT EXISTS usuarios_suscripciones (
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
      creado_en        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      actualizado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_usuarios_suscripciones_correo (correo),
      KEY idx_usuarios_suscripciones_plan (plan_id),
      CONSTRAINT fk_usuarios_suscripciones_plan FOREIGN KEY (plan_id) REFERENCES planes(id) ON DELETE SET NULL ON UPDATE CASCADE
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  ],
];

// Columnas nuevas que usa la app. Se agregan solas al arrancar la API si todavía no existen,
// así no hace falta correr SQL a mano (y se puede reiniciar las veces que sea).
const COLUMNAS = [
  // Categoría dentro del módulo (ej. "Tus hijos" en Proyecto de vida)
  ["videos", "subcategoria", "VARCHAR(150) NULL"],
  // Marca el video para la biblioteca de Videos destacados de Inicio
  ["videos", "destacado", "TINYINT(1) NOT NULL DEFAULT 0"],
  // Estado de la República al que pertenece un PDF (para el selector de Jurídico)
  ["texto_plano", "estado", "VARCHAR(40) NULL"],
  // Subcategoría dentro del módulo para contenido de texto plano / imágenes / PDFs
  ["texto_plano", "subcategoria", "VARCHAR(150) NULL"],
  // Cuántos módulos incluye el plan (1, 3...). Vacío = lo deduce la app por el nivel del plan
  ["planes", "max_modulos", "INT NULL"],
  // IDs de planes recurrentes creados en Openpay by BBVA
  ["planes", "openpay_plan_mensual_id", "VARCHAR(80) NULL"],
  ["planes", "openpay_plan_anual_id", "VARCHAR(80) NULL"],
  // Módulos seleccionados por el suscriptor (JSON array de slugs)
  ["usuarios_suscripciones", "modulos_elegidos", "TEXT NULL"],
  // Referencias de cliente y suscripción en Openpay by BBVA
  ["usuarios_suscripciones", "openpay_customer_id", "VARCHAR(80) NULL"],
  ["usuarios_suscripciones", "openpay_subscription_id", "VARCHAR(80) NULL"],
  ["usuarios_suscripciones", "openpay_status", "VARCHAR(40) NULL"],
];

export async function migrar() {
  for (const [tabla, ddl] of TABLAS) {
    try {
      await db.query(ddl);
    } catch (err) {
      console.error(`Migración: no se pudo asegurar la tabla ${tabla}:`, err.message);
    }
  }

  for (const [tabla, columna, definicion] of COLUMNAS) {
    try {
      const [filas] = await db.query(
        `SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [tabla, columna],
      );
      if (filas.length) continue;
      await db.query(
        `ALTER TABLE \`${tabla}\` ADD COLUMN \`${columna}\` ${definicion}`,
      );
      console.log(`Migración: ${tabla}.${columna} agregada`);
    } catch (err) {
      console.error(
        `Migración: no se pudo revisar ${tabla}.${columna}:`,
        err.message,
      );
    }
  }
}
