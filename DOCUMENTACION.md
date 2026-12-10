# Documentación Técnica del Proyecto — Reinicio

Esta guía describe la arquitectura, base de datos, endpoints, reglas de negocio y flujo de despliegue en producción del proyecto **Reinicio**, para que cualquier persona del equipo pueda entender cómo funciona y cómo operarlo sin romper producción.

---

## 1. Arquitectura general

El repositorio reúne varios módulos dentro de la misma raíz:

| Carpeta | Tecnología | Puerto / Uso | Descripción |
| :--- | :--- | :--- | :--- |
| `api/` | Node.js + Express + MySQL | `4001` (producción actual) / `4000` (ejemplo original) | API REST, autenticación JWT del panel, catálogo público y entrega de archivos en `api/uploads/`. |
| `app/` | React + Vite (`app/dist/`) | Servido por IIS (raíz del sitio) | Aplicación web para usuarios finales (cursos, videos, módulos, Banco de ayuda, PDFs por estado, planes). |
| `panel/` | React + Vite (`panel/dist/`) | `/panel/` desde la API | Panel administrativo para subir y publicar videos, miniaturas y material. |
| `landing/` | Sitio estático / Astro | Landing pública | Página informativa/comercial estática. |
| `comercial/` | React + Vite | Módulo comercial | Vistas comerciales independientes. |

### Cómo atiende IIS en producción (`C:\inetpub\wwwroot\reinicio`)
- **Raíz del sitio en IIS:** apunta a `app/dist/`.
- **Reglas de proxy (`app/dist/web.config`):**
  - `/api/*` → reescribe hacia `http://127.0.0.1:4001/api/{R:1}`
  - `/uploads/*` → reescribe hacia `http://127.0.0.1:4001/uploads/{R:1}`
  - Cualquier otra ruta (SPA fallback) → `/index.html`
- *(Nota: también existe `web.config` en la raíz del repo apuntando a `4001`, pero cuando IIS apunta a `app/dist/`, el archivo activo es `app/dist/web.config`.)*

---

## 2. Advertencia crítica sobre `app/src/` vs `app/dist/`

> [!IMPORTANT]
> **No ejecutes `npm run build` en `app/` ni `npm run construir` en la raíz sin sincronizar antes `app/src/`.**
>
> Los cambios recientes aplicados directamente sobre producción (filtro y apertura de PDFs por estado, desbloqueo de **Banco de ayuda** para los 3 planes, ocultamiento de **Iniciar sesión** con plan activo, barra de navegación solo con **Cursos**, y redirección directa a **Cursos** al tener plan) se encuentran compilados en **`app/dist/assets/index-CoaBekH4.js`** y **`app/dist/index.html` (`?v=19`)**.
>
> El código en `app/src/` corresponde a una versión anterior; correr `vite build` sobrescribiría `app/dist/` y revertiría esas funcionalidades.
>
> **Protección activa en `package.json`:** `npm run build` (en `app/package.json`) y `npm run construir` (en `package.json` raíz) están bloqueados intencionalmente y abortan con código `1` para evitar sobrescribir `app/dist/` por accidente. Para compilar solo el panel administrativo usa `npm run construir:panel`; únicamente cuando `app/src/` esté sincronizado existe `build:force` en `app/package.json`.

### Qué pasa si alguien ejecuta `npm run build` por error (y cómo recuperarlo)
Si en `git status` ves:
- `deleted: app/dist/assets/index-CoaBekH4.js`
- `modified: app/dist/index.html` y `modified: app/dist/web.config`
- archivos nuevos `app/dist/assets/index-*.js` sin rastrear

significa que alguien compiló `app/src/` encima de `app/dist/`. Eso borra los cambios recientes y regresa `app/dist/web.config` a la versión anterior. Para restaurar todo sin tocar videos, PDFs ni `.env`:

```powershell
git restore app/dist/
git clean -fd app/dist/
git pull origin main
```

Después recarga el navegador con `Ctrl + F5`.

---

## 3. Base de datos (MySQL)

Base de datos: `reinicio` (charset `utf8mb4`).

### Scripts SQL
- **`api/database.sql`**: crea la base `reinicio` y las tablas principales:
  - `planes`: `clave` (`estandar`, `plus`, `premium`), `nombre`, `nivel` (`1`, `2`, `3`), `precio_mensual`, `precio_anual`, `beneficios`.
  - `categorias`: `slug` (`juridico`, `cuerpo`, `mente`, `finanzas`, `proyecto-de-vida`, `yo`), `nombre`, `orden`.
  - `videos`: `titulo`, `descripcion`, `categoria_id`, `plan_id`, `archivo`, `miniatura`, `duracion_seg`, `publicado`, `publicado_en`.
- **`api/documentos_estado.sql`**: crea y puebla la tabla `documentos_estado` (`id`, `estado`, `titulo`, `archivo`, `publicado`, `actualizado_en`) con los códigos civiles y penales por estado de la República Mexicana.

---

## 4. Backend (`api/`)

### Variables de entorno (`api/.env`)
`api/.env` **no está en Git** (está en `.gitignore`). En producción debe existir `C:\inetpub\wwwroot\reinicio\api\.env` con:
- `PORT=4001` *(se movió de `4000` a `4001` para evitar conflicto con un proceso previo en el puerto `4000`)*
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=reinicio`
- `ADMIN_USER`, `ADMIN_PASS`, `JWT_SECRET`
- `MAX_VIDEO_MB=500`

### Rutas principales (`api/src/server.js`)
- **Salud:**
  - `GET /api/salud` → ejecuta `SELECT 1` y devuelve `{ ok: true, db: 'connected' }` (o `503` si falla MySQL).
- **Catálogo público (`api/src/routes/catalogo.js`):**
  - `GET /api/catalogo` → devuelve `{ planes, categorias, videos, textoPlano, documentosEstado }`.
  - *Nota:* la consulta a `documentos_estado` está dentro de un `try/catch`; si la tabla no existe o falla en BD, devuelve `documentosEstado: []` sin tirar el endpoint.
- **Archivos estáticos y descargas:**
  - `/uploads/*` → sirve `api/uploads/` (`videos/`, `miniaturas/`, `documentacion/`).
  - `GET /api/descargas/:carpeta/:archivo` (`api/src/routes/descargas.js`) → descarga segura limitada a `documentacion`, `videos` y `miniaturas`.
- **Panel administrativo:**
  - `POST /api/auth/login` → valida `ADMIN_USER` / `ADMIN_PASS` y emite JWT (8h).
  - `/api/admin/*` → protegido con `Authorization: Bearer <token>` para gestionar videos y opciones.

---

## 5. Lógica funcional de la App (`app/dist/`)

1. **Planes y acceso a módulos:**
   - Existen 3 niveles de plan: nivel `1` (`estandar`), nivel `2` (`plus`), nivel `3` (`premium`).
   - El plan nivel 3 (`premium` / `"completo"`) desbloquea todos los módulos.
   - **Banco de ayuda (`banco-ayuda`):** está disponible para **los 3 planes** siempre que el usuario tenga un plan activo (`nivel >= 1`). Si no tiene plan activo, aparece bloqueado. Al hacer clic estando desbloqueado, abre la sección `banco-ayuda`.
2. **Navegación con plan activo:**
   - En la barra de navegación solo se muestra **Cursos**.
   - Cuando el usuario tiene un plan activo, la vista por defecto (y el clic en el logo) redirige directamente a **Cursos** en lugar de mostrar el panel de inicio anterior.
   - Si no tiene plan activo, la ruta inicial muestra la vista comercial/landing.
3. **Sesión y menú de usuario:**
   - El botón **Iniciar sesión** (tanto en la cabecera como en el menú desplegable) solo se muestra cuando **no** hay sesión (`reinicio_sesion`) ni suscripción/plan activo.
   - La opción **Cerrar sesión** aparece cuando hay sesión o plan activo, limpiando ambos estados.
4. **PDFs por estado (sección Jurídico):**
   - Los archivos físicos viven en `api/uploads/documentacion/*.pdf` (65 PDFs).
   - La metadata y asociación por estado vienen de `documentosEstado` en `GET /api/catalogo`.

---

## 6. Archivos que NO están en Git (`.gitignore`)

Al clonar o actualizar producción, toma en cuenta que Git **ignora**:
- `api/.env` (credenciales y puerto)
- `api/uploads/videos/*` (videos `.mp4` subidos)
- `api/uploads/miniaturas/*` (miniaturas `.jpg` subidas)
- `archivos/` y `landing/videos/` (archivos `.mp4`)
- `*/node_modules/`
- `api/uploads/documentacion/*.zip`

**Regla en producción:** nunca uses comandos destructivos tipo espejo (`robocopy /MIR`) ni borres `api/uploads/` o `api/.env`. Usa `git pull origin main` para actualizar código y compilados.

---

## 7. Operación y despliegue en producción (`C:\inetpub\wwwroot\reinicio`)

### Actualizar cambios desde Git
```powershell
cd C:\inetpub\wwwroot\reinicio
git pull origin main
```
Después, en el navegador del usuario recargar con `Ctrl + F5` (en `app/dist/index.html` se incrementa `?v=XX` en cada cambio del bundle para evitar caché).

### Levantar o reiniciar la API (puerto `4001`)
**Opción recomendada (segundo plano con PM2):**
```powershell
cd C:\inetpub\wwwroot\reinicio\api
& "$env:APPDATA\npm\pm2.cmd" start src/server.js --name reinicio-api
& "$env:APPDATA\npm\pm2.cmd" save
```
Para reiniciar tras cambios en `api/`:
```powershell
& "$env:APPDATA\npm\pm2.cmd" restart reinicio-api
```

**Opción manual (consola abierta):**
```powershell
cd C:\inetpub\wwwroot\reinicio
npm run iniciar
```
*(Si se cierra esa ventana de PowerShell, la API se detiene).*
