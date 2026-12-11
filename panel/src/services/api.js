// Comunicación con la API. Guarda el token de sesión y lo manda en cada petición.

const CLAVE = "reinicio-panel-sesion";
const BASE_API = (import.meta.env?.VITE_API_URL || "/api").replace(/\/+$/, "");

const leerSesion = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
};

let sesionActual = leerSesion(); // { token, usuario }
let alExpirar = () => {};

export const sesion = {
  get usuario() {
    return sesionActual?.usuario ?? null;
  },
  guardar(datos) {
    sesionActual = datos;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      /* sin almacenamiento: solo dura esta pestaña */
    }
  },
  cerrar() {
    sesionActual = null;
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* nada que limpiar */
    }
  },
  // App.jsx registra aquí qué hacer cuando el token caduca
  alExpirar(fn) {
    alExpirar = fn;
  },
};

const encabezadoAuth = () =>
  sesionActual?.token ? { Authorization: `Bearer ${sesionActual.token}` } : {};

const manejarRespuesta = (status, datos) => {
  if (status === 401 && sesionActual) {
    sesion.cerrar();
    alExpirar();
  }
  if (status < 200 || status >= 300) {
    const error = new Error(
      datos?.error || "Algo salió mal, intenta de nuevo.",
    );
    error.errores = datos?.errores || {};
    throw error;
  }
  return datos;
};

export async function api(ruta, { method = "GET", body } = {}) {
  const rutaLimpia = ruta.startsWith("/") ? ruta : `/${ruta}`;
  let res;
  try {
    res = await fetch(`${BASE_API}${rutaLimpia}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...encabezadoAuth(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }
  const datos = await res.json().catch(() => ({}));
  return manejarRespuesta(res.status, datos);
}

export async function iniciarSesion(usuario, password) {
  const datos = await api("/auth/login", {
    method: "POST",
    body: { usuario, password },
  });
  sesion.guardar(datos);
  return datos;
}

function subirConXhr({ url, method, formData, onProgreso }) {
  const xhr = new XMLHttpRequest();

  const promesa = new Promise((resolve, reject) => {
    xhr.open(method, url);
    Object.entries(encabezadoAuth()).forEach(([k, v]) =>
      xhr.setRequestHeader(k, v),
    );

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgreso?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let datos = {};
      try {
        datos = JSON.parse(xhr.responseText);
      } catch {
        /* respuesta vacía */
      }
      try {
        resolve(manejarRespuesta(xhr.status, datos));
      } catch (err) {
        reject(err);
      }
    };
    xhr.onerror = () =>
      reject(new Error("Se perdió la conexión durante la subida."));
    xhr.onabort = () =>
      reject(
        Object.assign(new Error("Subida cancelada."), { cancelado: true }),
      );

    xhr.send(formData);
  });

  return { promesa, cancelar: () => xhr.abort() };
}

// fetch no reporta el avance de subida, por eso aquí usamos XMLHttpRequest.
// Regresa la promesa y una función para cancelar.
export function enviarVideo({ id, formData, onProgreso }) {
  const esTexto = formData?.get("tipo") === "texto";
  const base = esTexto
    ? `${BASE_API}/admin/texto-plano`
    : `${BASE_API}/admin/videos`;
  return subirConXhr({
    url: id ? `${base}/${id}` : base,
    method: id ? "PUT" : "POST",
    formData,
    onProgreso,
  });
}

// Función independiente para subir la documentación texto y multiformato (videos, imágenes, PDFs)
export function enviarTextoPlano({ id, formData, onProgreso }) {
  const base = `${BASE_API}/admin/texto-plano`;
  return subirConXhr({
    url: id ? `${base}/${id}` : base,
    method: id ? "PUT" : "POST",
    formData,
    onProgreso,
  });
}

// Sube o actualiza el PDF correspondiente a un estado de la República
export function enviarDocumentoEstado({ formData, onProgreso }) {
  return subirConXhr({
    url: `${BASE_API}/admin/documentos-estado`,
    method: "POST",
    formData,
    onProgreso,
  });
}
