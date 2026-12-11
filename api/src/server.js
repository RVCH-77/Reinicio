import dotenv from "dotenv";
dotenv.config({ path: new URL("../.env", import.meta.url) });

import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import catalogoRoutes from "./routes/catalogo.js";
import adminRoutes from "./routes/admin.js";
import suscripcionesRoutes from "./routes/suscripciones.js";
import { CARPETA_UPLOADS } from "./middleware/subidas.js";
import { migrar } from "./migraciones.js";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

// Evita que proxies o conexiones inactivas cierren el socket a medias
app.use((req, res, next) => {
  res.setHeader("Connection", "keep-alive");
  next();
});

const RAIZ = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const CARPETA_UPLOADS_RAIZ = path.join(RAIZ, "uploads");

function obtenerCarpetasUploads() {
  const candidatas = [CARPETA_UPLOADS, CARPETA_UPLOADS_RAIZ];
  const unicas = [];
  for (const dir of candidatas) {
    const resuelta = path.resolve(dir);
    if (!unicas.includes(resuelta)) unicas.push(resuelta);
  }
  return unicas;
}

function estaDentroDeCarpeta(rutaObjetivo, carpetaBase) {
  const baseConSeparador = carpetaBase.endsWith(path.sep)
    ? carpetaBase
    : carpetaBase + path.sep;
  return rutaObjetivo.startsWith(baseConSeparador);
}

function buscarArchivoEnCarpeta(baseDir, nombreBuscado) {
  if (!fs.existsSync(baseDir)) return null;
  const entradas = fs.readdirSync(baseDir, { withFileTypes: true });
  for (const entrada of entradas) {
    const completa = path.join(baseDir, entrada.name);
    if (entrada.isDirectory()) {
      const hallado = buscarArchivoEnCarpeta(completa, nombreBuscado);
      if (hallado) return hallado;
    } else if (entrada.isFile() && entrada.name === nombreBuscado) {
      return completa;
    }
  }
  return null;
}

function resolverRutaArchivoDescarga(relativo) {
  const limpio = String(relativo || "").replace(/^[/\\]+/, "");
  if (!limpio) return null;

  const carpetas = obtenerCarpetasUploads();

  for (const base of carpetas) {
    const candidata = path.resolve(base, limpio);
    if (!estaDentroDeCarpeta(candidata, base)) {
      return { error: "Archivo no válido.", status: 400 };
    }
    if (fs.existsSync(candidata) && fs.statSync(candidata).isFile()) {
      return { ruta: candidata };
    }
  }

  const nombreSolo = path.basename(limpio);
  for (const base of carpetas) {
    const encontrada = buscarArchivoEnCarpeta(base, nombreSolo);
    if (encontrada && estaDentroDeCarpeta(encontrada, base)) {
      return { ruta: encontrada };
    }
  }

  return null;
}

for (const base of obtenerCarpetasUploads()) {
  for (const sub of [
    "videos",
    "miniaturas",
    "documentacion",
    "documento_estado",
    "documentos-estado",
  ]) {
    fs.mkdirSync(path.join(base, sub), { recursive: true });
  }
  app.use("/uploads", express.static(base));
}
app.use("/uploads", (req, res) => res.status(404).end());

// Documentos PDF publicados por estado para el menú de descargas
app.get("/api/documentos-estado", async (req, res, next) => {
  try {
    const estado = String(req.query.estado || "").trim();
    let filas;
    if (estado) {
      [filas] = await db.query(
        `SELECT id, estado, titulo, archivo, publicado, actualizado_en
         FROM documentos_estado
         WHERE (publicado IS NULL OR publicado = 1 OR publicado = TRUE)
           AND (
             LOWER(TRIM(estado)) = LOWER(TRIM(?))
             OR LOWER(TRIM(estado)) LIKE CONCAT('%', LOWER(TRIM(?)), '%')
           )
         ORDER BY id DESC`,
        [estado, estado],
      );
    } else {
      [filas] = await db.query(
        `SELECT id, estado, titulo, archivo, publicado, actualizado_en
         FROM documentos_estado
         WHERE (publicado IS NULL OR publicado = 1 OR publicado = TRUE)
         ORDER BY estado ASC, id DESC`,
      );
    }

    res.json(
      filas.map((f) => {
        const resArchivo = resolverRutaArchivoDescarga(
          path.join("documento_estado", String(f.archivo || "")),
        );
        const nombreReal = resArchivo?.ruta
          ? path.basename(resArchivo.ruta)
          : f.archivo;
        const subcarpetaReal = resArchivo?.ruta
          ? path.basename(path.dirname(resArchivo.ruta))
          : "documento_estado";

        return {
          id: f.id,
          estado: f.estado,
          titulo: f.titulo,
          archivo: nombreReal,
          url: `/uploads/${subcarpetaReal}/${nombreReal}`,
          publicado: f.publicado === undefined ? true : Boolean(f.publicado),
          actualizadoEn: f.actualizado_en,
        };
      }),
    );
  } catch (err) {
    next(err);
  }
});

// Descarga segura de archivos: valida existencia real en disco para no enviar JSON como descarga
app.get("/api/descargas/*", (req, res) => {
  let relativo = "";
  try {
    relativo = decodeURIComponent(req.params[0] || "");
  } catch {
    return res.status(400).json({ error: "Ruta de archivo inválida." });
  }
  const resultado = resolverRutaArchivoDescarga(relativo);

  if (!resultado) {
    return res.status(404).json({ error: "Archivo no encontrado." });
  }

  if (resultado.error) {
    return res.status(resultado.status || 400).json({ error: resultado.error });
  }

  const nombreDescarga = path.basename(resultado.ruta);
  if (path.extname(nombreDescarga).toLowerCase() === ".pdf") {
    res.setHeader("Content-Type", "application/pdf");
  }
  return res.download(resultado.ruta, nombreDescarga, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: "Archivo no encontrado." });
    }
  });
});

app.get("/api/salud", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    console.error("Error en /api/salud:", err);
    res.status(503).json({ ok: false, db: "disconnected" });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/catalogo", catalogoRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", suscripcionesRoutes);
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Ruta no encontrada." }),
);

// En el servidor, la misma API sirve el panel y la app ya compilados (npm run construir).
// En desarrollo esas carpetas no existen y se usan los "npm run dev" de cada proyecto.
const DIST_PANEL = path.join(RAIZ, "panel", "dist");
const DIST_APP = path.join(RAIZ, "app", "dist");

if (fs.existsSync(DIST_PANEL)) {
  app.use("/panel", express.static(DIST_PANEL));
  app.get(["/panel", "/panel/*"], (req, res) =>
    res.sendFile(path.join(DIST_PANEL, "index.html")),
  );
}

if (fs.existsSync(DIST_APP)) {
  app.use(express.static(DIST_APP));
  app.get("*", (req, res, next) => {
    if (path.extname(req.path)) {
      return res.status(404).end();
    }
    res.sendFile(path.join(DIST_APP, "index.html"));
  });
}

app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada." }));

// Manejo central de errores
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const mensajes = {
      LIMIT_FILE_SIZE: `El archivo pesa más de ${process.env.MAX_VIDEO_MB || 500} MB.`,
      LIMIT_UNEXPECTED_FILE: "Ese tipo de archivo no está permitido.",
    };
    return res
      .status(400)
      .json({ error: mensajes[err.code] || "No se pudo subir el archivo." });
  }
  console.error(err);
  res.status(500).json({ error: "Ocurrió un error en el servidor." });
});

await migrar();

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Reinicio corriendo en http://localhost:${PORT}`);
  if (fs.existsSync(DIST_APP))
    console.log(`  App:   http://localhost:${PORT}/`);
  if (fs.existsSync(DIST_PANEL))
    console.log(`  Panel: http://localhost:${PORT}/panel/`);
});
