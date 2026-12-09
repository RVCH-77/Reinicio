# Reinicio: demo con panel de administración

Tres proyectos que trabajan juntos:

    api/     Node + Express + MySQL. Guarda los videos y sirve el catálogo (puerto 4000)
    panel/   React + Vite. Panel para subir y administrar videos (puerto 5174)
    app/     React + Vite. La app Reinicio, ahora lee el catálogo de la API (puerto 5173)

## 1. Base de datos

    mysql -u root -p < api/database.sql

Crea la base `reinicio` con las tablas `planes`, `categorias` y `videos`,
y precarga los 3 planes y las 5 categorías.

## 2. API

    cd api
    cp .env.example .env      (en Windows: copy .env.example .env)
    npm install
    npm run dev

Edita `.env` con tu usuario y contraseña de MySQL. Ahí mismo están el usuario
y contraseña del panel (por defecto admin / reinicio2026).

## 3. Panel y app (cada uno en su terminal)

    cd panel && npm install && npm run dev     -> http://localhost:5174
    cd app   && npm install && npm run dev     -> http://localhost:5173

En desarrollo, Vite manda /api y /uploads a la API automáticamente (ver vite.config.js).

## Modo servidor (un solo proceso y un solo puerto)

Desde la carpeta raíz reinicio-demo:

    npm run instalar      instala dependencias de api, app y panel
    npm run construir     compila app y panel (crea app/dist y panel/dist)
    npm run iniciar       arranca la API, que también sirve:
                            http://servidor:4000/         la app
                            http://servidor:4000/panel/   el panel

Si cambias algo en app o panel, vuelve a correr "npm run construir" y reinicia la API.
La carpeta api/uploads guarda los videos: no la borres al actualizar.

## Cómo funciona

1. En el panel subes un video, eliges categoría y plan.
2. La duración y la miniatura se sacan en el navegador (no hace falta ffmpeg).
3. El archivo se guarda en api/uploads y el registro en MySQL.
4. Si está publicado, aparece en la app. Un plan ve todo lo de su nivel o menor:
   estándar (1) < plus (2) < premium (3).
5. "Nuevo" muestra lo publicado en los últimos 14 días.

## Endpoints

    POST   /api/auth/login                  { usuario, password } -> { token }
    GET    /api/catalogo                    planes, categorías y videos publicados (público)
    GET    /api/admin/opciones              planes y categorías para el formulario
    GET    /api/admin/videos                todos los videos
    POST   /api/admin/videos                multipart: video, miniatura, titulo, descripcion, categoriaId, planId, publicado, duracionSeg
    PUT    /api/admin/videos/:id            igual que POST; video y miniatura son opcionales
    PATCH  /api/admin/videos/:id/publicado  { publicado: true|false }
    DELETE /api/admin/videos/:id            borra el registro y sus archivos

Las rutas /api/admin requieren el header Authorization: Bearer <token>.

## Limitaciones del demo (no llevar así a producción)

- Los videos se sirven desde una carpeta pública: quien tenga el link lo puede ver.
- El plan del usuario en la app sigue siendo simulado en el navegador; la API
  no verifica quién está viendo.
- Un solo administrador definido en .env.
- Formato recomendado: MP4 (H.264). Algunos .mov de iPhone (HEVC) no se ven en Chrome.
