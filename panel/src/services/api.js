// Comunicación con la API. Guarda el token de sesión y lo manda en cada petición.

const CLAVE = 'reinicio-panel-sesion'

const leerSesion = () => {
  try { return JSON.parse(localStorage.getItem(CLAVE)) } catch { return null }
}

let sesionActual = leerSesion()
let alExpirar = () => {}

export const sesion = {
  get usuario() { return sesionActual?.usuario ?? null },
  guardar(datos) {
    sesionActual = datos
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)) } catch { /* sin almacenamiento: solo dura esta pestaña */ }
  },
  cerrar() {
    sesionActual = null
    try { localStorage.removeItem(CLAVE) } catch { /* nada que limpiar */ }
  },
  // App.jsx registra aquí qué hacer cuando el token caduca
  alExpirar(fn) { alExpirar = fn },
}

const encabezadoAuth = () => (sesionActual?.token ? { Authorization: `Bearer ${sesionActual.token}` } : {})

const manejarRespuesta = (status, datos) => {
  if (status === 401 && sesionActual) {
    sesion.cerrar()
    alExpirar()
  }
  if (status < 200 || status >= 300) {
    const error = new Error(datos?.error || 'Algo salió mal, intenta de nuevo.')
    error.errores = datos?.errores || {}
    throw error
  }
  return datos
}

export async function api(ruta, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`/api${ruta}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...encabezadoAuth() },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('No hay conexión con el servidor.')
  }
  const datos = await res.json().catch(() => ({}))
  return manejarRespuesta(res.status, datos)
}

export async function iniciarSesion(usuario, password) {
  const datos = await api('/auth/login', { method: 'POST', body: { usuario, password } })
  sesion.guardar(datos)
  return datos
}

export function enviarVideo({ id, formData, onProgreso }) {
  const xhr = new XMLHttpRequest()

  const promesa = new Promise((resolve, reject) => {
    xhr.open(id ? 'PUT' : 'POST', id ? `/api/admin/videos/${id}` : '/api/admin/videos')
    Object.entries(encabezadoAuth()).forEach(([k, v]) => xhr.setRequestHeader(k, v))

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgreso?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      let datos = {}
      try { datos = JSON.parse(xhr.responseText) } catch { /* respuesta vacía */ }
      try { resolve(manejarRespuesta(xhr.status, datos)) } catch (err) { reject(err) }
    }
    xhr.onerror = () => reject(new Error('Se perdió la conexión durante la subida.'))
    xhr.onabort = () => reject(Object.assign(new Error('Subida cancelada.'), { cancelado: true }))

    xhr.send(formData)
  })

  return { promesa, cancelar: () => xhr.abort() }
}


export function enviarTextoPlano({ id, formData, onProgreso }) {
  const xhr = new XMLHttpRequest()

  const promesa = new Promise((resolve, reject) => {
    xhr.open(id ? 'PUT' : 'POST', id ? `/api/admin/texto-plano/${id}` : '/api/admin/texto-plano')
    Object.entries(encabezadoAuth()).forEach(([k, v]) => xhr.setRequestHeader(k, v))

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgreso?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      let datos = {}
      try { datos = JSON.parse(xhr.responseText) } catch { /* respuesta vacía */ }
      try { resolve(manejarRespuesta(xhr.status, datos)) } catch (err) { reject(err) }
    }
    xhr.onerror = () => reject(new Error('Se perdió la conexión durante la subida.'))
    xhr.onabort = () => reject(Object.assign(new Error('Subida cancelada.'), { cancelado: true }))

    xhr.send(formData)
  })

  return { promesa, cancelar: () => xhr.abort() }
}


export async function enviarTextoPlanoSimple({ id, formData }) {
  const rutaFinal = id ? `/admin/texto-plano/${id}` : '/admin/texto-plano'
  const metodo = id ? 'PUT' : 'POST'

  let res
  try {
    res = await fetch(`/api${rutaFinal}`, {
      method: metodo,
      headers: {
        ...encabezadoAuth(),
      },
      body: formData,
    })
  } catch {
    throw new Error('No hay conexión con el servidor.')
  }

  const datos = await res.json().catch(() => ({}))
  return manejarRespuesta(res.status, datos)
}
  