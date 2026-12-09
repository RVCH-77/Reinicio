import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  UploadCloud,
} from 'lucide-react'
import Modal from './Modal'
import Select from './Select'
import Interruptor from './Interruptor'
import { enviarTextoPlanoSimple, enviarVideo } from '../services/api'
import {
  capturarFotograma,
  formatoDuracion,
  formatoPeso,
  leerVideo,
} from '../utils/video'

import { quienLoVe } from '../utils/planes'

export default function VideoForm({ video, opciones, onCerrar, onGuardado }) {
  const editando = !!video
  const { planes, categorias } = opciones

  const tipoInicial = video
    ? video.videoUrl
      ? 'video'
      : video.pdfUrl
        ? 'pdf'
        : 'imagen'
    : 'video'

  const [tipoContenido, setTipoContenido] = useState(tipoInicial)

  const [form, setForm] = useState({
    titulo: video?.titulo ?? '',
    descripcion: video?.descripcion ?? '',
    categoriaId: String(video?.categoriaId ?? ''),
    planId: String(video?.planId ?? planes[0]?.id ?? ''),
    publicado: video?.publicado ?? true,
  })

  // Video
  const [archivo, setArchivo] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState(video?.videoUrl ?? null)
  const [duracionSeg, setDuracionSeg] = useState(video?.duracionSeg ?? 0)
  const [miniatura, setMiniatura] = useState(null)
  const [miniaturaUrl, setMiniaturaUrl] = useState(video?.miniaturaUrl ?? null)

  // Imagen
  const [imagenArchivo, setImagenArchivo] = useState(null)
  const [imagenVistaPrevia, setImagenVistaPrevia] = useState(
    video?.imagenUrl ?? null
  )

  // PDF
  const [pdfArchivo, setPdfArchivo] = useState(null)
  const [pdfNombre, setPdfNombre] = useState(
    video?.pdfUrl ? 'Documento PDF actual' : null
  )

  const [leyendo, setLeyendo] = useState(false)
  const [arrastrando, setArrastrando] = useState(false)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [progreso, setProgreso] = useState(null)
  const subiendo = progreso !== null

  const subida = useRef(null)
  const reproductor = useRef(null)
  const inputArchivo = useRef(null)
  const inputImagen = useRef(null)
  const inputPdf = useRef(null)

  const urlsTemporales = useRef([])
  useEffect(
    () => () => urlsTemporales.current.forEach((u) => URL.revokeObjectURL(u)),
    []
  )
  const urlTemporal = (blob) => {
    const u = URL.createObjectURL(blob)
    urlsTemporales.current.push(u)
    return u
  }

  const cambiarTipo = (nuevoTipo) => {
    setTipoContenido(nuevoTipo)
    setErrores({})
    setErrorGeneral('')

    if (nuevoTipo !== 'video') {
      setArchivo(null)
      setVistaPrevia(null)
      setDuracionSeg(0)
      setMiniatura(null)
      setMiniaturaUrl(null)
    }
    if (nuevoTipo !== 'imagen') {
      setImagenArchivo(null)
      setImagenVistaPrevia(null)
    }
    if (nuevoTipo !== 'pdf') {
      setPdfArchivo(null)
      setPdfNombre(null)
    }
  }

  const cambiar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  const elegirArchivoVideo = async (file) => {
    if (!file) return
    if (!file.type.startsWith('video/')) {
      setErrores((e) => ({ ...e, archivo: 'Ese archivo no es un video.' }))
      return
    }
    setErrores((e) => ({ ...e, archivo: undefined }))
    setLeyendo(true)
    try {
      const datos = await leerVideo(file)
      urlsTemporales.current.push(datos.url)
      setArchivo(file)
      setVistaPrevia(datos.url)
      setDuracionSeg(datos.duracionSeg)
      setMiniatura(datos.miniatura)
      setMiniaturaUrl(urlTemporal(datos.miniatura))
      setForm((f) =>
        f.titulo
          ? f
          : {
              ...f,
              titulo: file.name
                .replace(/\.[^.]+$/, '')
                .replace(/[-_]+/g, ' '),
            }
      )
    } catch (err) {
      setErrores((e) => ({ ...e, archivo: err.message }))
    } finally {
      setLeyendo(false)
    }
  }

  const elegirImagen = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrores((e) => ({
        ...e,
        archivo: 'El archivo debe ser una imagen (PNG o JPG).',
      }))
      return
    }
    setErrores((e) => ({ ...e, archivo: undefined }))
    setImagenArchivo(file)
    setImagenVistaPrevia(urlTemporal(file))
  }

  const elegirPdf = (file) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      setErrores((e) => ({
        ...e,
        archivo: 'El documento debe estar en formato PDF.',
      }))
      return
    }
    setErrores((e) => ({ ...e, archivo: undefined }))
    setPdfArchivo(file)
    setPdfNombre(file.name)
  }

  const usarFotogramaActual = async () => {
    if (!reproductor.current) return
    try {
      const blob = await capturarFotograma(reproductor.current)
      setMiniatura(blob)
      setMiniaturaUrl(urlTemporal(blob))
    } catch {
      setErrorGeneral('No se pudo capturar el fotograma de este video.')
    }
  }

  const validar = () => {
    const e = {}
    const tieneVideo = Boolean(archivo || (editando && vistaPrevia))
    const tieneImagen = Boolean(imagenArchivo || (editando && imagenVistaPrevia))
    const tienePdf = Boolean(pdfArchivo || (editando && pdfNombre))
    const totalArchivos = [tieneVideo, tieneImagen, tienePdf].filter(Boolean).length

    if (totalArchivos === 0) {
      e.archivo =
        tipoContenido === 'imagen'
          ? 'Sube una imagen (PNG o JPG).'
          : tipoContenido === 'pdf'
            ? 'Sube el documento PDF.'
            : 'Sube un archivo.'
    } else if (totalArchivos > 1) {
      e.archivo =
        'Solo puedes subir uno: un video, una imagen o un PDF (no varios).'
    }

    if (form.titulo.trim().length < 3) {
      e.titulo = 'Escribe un título de al menos 3 letras.'
    }
    if (form.descripcion.trim().length < 10) {
      e.descripcion = 'Escribe una descripción de al menos 10 letras.'
    }
    if (!form.categoriaId) e.categoriaId = 'Elige una categoría.'
    if (!form.planId) e.planId = 'Elige un plan.'
    return e
  }

  const guardar = async (ev) => {
    ev.preventDefault()
    const e = validar()
    setErrores(e)
    setErrorGeneral('')
    if (Object.keys(e).length) return

    const datos = new FormData()
    datos.append('titulo', form.titulo.trim())
    datos.append('descripcion', form.descripcion.trim())
    datos.append('categoriaId', form.categoriaId)
    datos.append('planId', form.planId)
    datos.append('publicado', form.publicado ? '1' : '0')
    datos.append('tipo', tipoContenido === 'video' ? 'video' : 'texto')

    if (tipoContenido === 'video') {
      datos.append('duracionSeg', String(duracionSeg))
      if (archivo) datos.append('video', archivo)
      if (miniatura) datos.append('miniatura', miniatura, 'miniatura.jpg')
    } else if (tipoContenido === 'imagen') {
      if (imagenArchivo) datos.append('imagen', imagenArchivo)
    } else if (tipoContenido === 'pdf') {
      if (pdfArchivo) datos.append('pdf', pdfArchivo)
    }

    setProgreso(0)

    try {
      let guardado
      if (tipoContenido === 'video') {
        subida.current = enviarVideo({
          id: video?.id,
          formData: datos,
          onProgreso: setProgreso,
        })
        guardado = await subida.current.promesa
      } else {
        subida.current = null
        guardado = await enviarTextoPlanoSimple({
          id: video?.id,
          formData: datos,
        })
      }

      onGuardado(guardado, editando)
    } catch (err) {
      if (!err.cancelado) {
        setErrorGeneral(err.message || 'No se pudo guardar el contenido.')
        setErrores(err.errores || {})
      }
      setProgreso(null)
    } finally {
      subida.current = null
    }
  }

  const planElegido = planes.find((p) => String(p.id) === form.planId)

  return (
    <Modal
      titulo={editando ? 'Editar contenido' : 'Subir nuevo contenido'}
      onCerrar={onCerrar}
      bloqueado={subiendo}
      ancho={940}
    >
      <form className="formulario" onSubmit={guardar} noValidate>
        {/* Columna izquierda: elegir solo Video, solo Imagen o solo PDF */}
        <div className="formulario__media">
          {!editando && (
            <div
              className="selector-tipo-contenido"
              style={{
                marginBottom: '16px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className={`btn ${
                  tipoContenido === 'video' ? 'btn--primario' : 'btn--fantasma'
                }`}
                onClick={() => cambiarTipo('video')}
              >
                <Film size={16} /> Video
              </button>
              <button
                type="button"
                className={`btn ${
                  tipoContenido === 'imagen' ? 'btn--primario' : 'btn--fantasma'
                }`}
                onClick={() => cambiarTipo('imagen')}
              >
                <ImageIcon size={16} /> Imagen
              </button>
              <button
                type="button"
                className={`btn ${
                  tipoContenido === 'pdf' ? 'btn--primario' : 'btn--fantasma'
                }`}
                onClick={() => cambiarTipo('pdf')}
              >
                <FileText size={16} /> PDF
              </button>
            </div>
          )}

          {tipoContenido === 'video' && (
            <>
              {vistaPrevia ? (
                <div className="vista-previa">
                  <video
                    ref={reproductor}
                    src={vistaPrevia}
                    controls
                    playsInline
                    preload="metadata"
                    className="vista-previa__video"
                  />
                  <div className="vista-previa__barra">
                    <span>
                      {archivo
                        ? `${archivo.name} · ${formatoPeso(archivo.size)}`
                        : 'Video actual'}{' '}
                      · {formatoDuracion(duracionSeg)}
                    </span>
                    <button
                      type="button"
                      className="btn btn--fantasma btn--chico"
                      onClick={() => inputArchivo.current?.click()}
                      disabled={subiendo || leyendo}
                    >
                      <RefreshCw size={14} /> Cambiar
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    'zona-subida' +
                    (arrastrando ? ' zona-subida--activa' : '') +
                    (errores.archivo ? ' zona-subida--error' : '')
                  }
                  onDragOver={(e) => {
                    e.preventDefault()
                    setArrastrando(true)
                  }}
                  onDragLeave={() => setArrastrando(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setArrastrando(false)
                    elegirArchivoVideo(e.dataTransfer.files[0])
                  }}
                  onClick={() => inputArchivo.current?.click()}
                  role="button"
                  tabIndex={0}
                >
                  {leyendo ? (
                    <Loader2 size={34} className="girando" />
                  ) : (
                    <UploadCloud size={36} strokeWidth={1.5} />
                  )}
                  <strong>
                    {leyendo ? 'Leyendo video' : 'Arrastra tu video aquí'}
                  </strong>
                  <span>Obligatorio · MP4 recomendado (solo uno).</span>
                </div>
              )}
              <input
                ref={inputArchivo}
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => {
                  elegirArchivoVideo(e.target.files[0])
                  e.target.value = ''
                }}
              />

              <div className="miniatura-elegida">
                <div className="miniatura-elegida__img">
                  {miniaturaUrl ? (
                    <img src={miniaturaUrl} alt="Miniatura del video" />
                  ) : (
                    <Film size={20} strokeWidth={1.5} />
                  )}
                </div>
                <div className="miniatura-elegida__texto">
                  <strong>Miniatura</strong>
                  <span>
                    Opcional · Se toma sola del video si subes uno.
                  </span>
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={usarFotogramaActual}
                    disabled={!vistaPrevia || subiendo}
                  >
                    <Camera size={14} /> Usar fotograma actual
                  </button>
                </div>
              </div>
            </>
          )}

          {tipoContenido === 'imagen' && (
            <div>
              {imagenVistaPrevia ? (
                <div className="vista-previa">
                  <img
                    src={imagenVistaPrevia}
                    alt="Vista previa"
                    style={{
                      width: '100%',
                      borderRadius: '8px',
                      maxHeight: '240px',
                      objectFit: 'cover',
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={() => inputImagen.current?.click()}
                    style={{ marginTop: '8px' }}
                    disabled={subiendo}
                  >
                    <RefreshCw size={14} /> Cambiar imagen
                  </button>
                </div>
              ) : (
                <div
                  className={
                    'zona-subida' + (errores.archivo ? ' zona-subida--error' : '')
                  }
                  onClick={() => inputImagen.current?.click()}
                  role="button"
                  tabIndex={0}
                  style={{
                    padding: '28px',
                    textAlign: 'center',
                    border: '2px dashed var(--borde)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <ImageIcon size={34} strokeWidth={1.5} />
                  <strong>Sube una imagen</strong>
                  <span>Obligatorio · PNG o JPG (solo uno).</span>
                </div>
              )}
              <input
                ref={inputImagen}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  elegirImagen(e.target.files[0])
                  e.target.value = ''
                }}
              />
            </div>
          )}

          {tipoContenido === 'pdf' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px',
                  background: 'var(--fondo-secundario, #1e1e1e)',
                  borderRadius: '8px',
                  border: errores.archivo
                    ? '1px solid #ef4444'
                    : '1px solid transparent',
                }}
              >
                <FileText size={24} />
                <span
                  style={{
                    flex: 1,
                    fontSize: '0.92rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {pdfNombre || 'Ningún PDF seleccionado (obligatorio, solo uno)'}
                </span>
                <button
                  type="button"
                  className="btn btn--fantasma btn--chico"
                  onClick={() => inputPdf.current?.click()}
                  disabled={subiendo}
                >
                  Elegir PDF
                </button>
              </div>
              <input
                ref={inputPdf}
                type="file"
                accept="application/pdf"
                hidden
                onChange={(e) => {
                  elegirPdf(e.target.files[0])
                  e.target.value = ''
                }}
              />
            </div>
          )}

          {errores.archivo && (
            <p className="campo__mensaje" style={{ marginTop: '8px' }}>
              {errores.archivo}
            </p>
          )}
        </div>

        {/* Columna derecha: datos comunes */}
        <div className="formulario__datos">
          <Campo etiqueta="Título" error={errores.titulo}>
            <input
              value={form.titulo}
              onChange={(e) => cambiar('titulo', e.target.value)}
              maxLength={150}
              disabled={subiendo}
            />
          </Campo>

          <Campo etiqueta="Descripción" error={errores.descripcion}>
            <textarea
              rows={4}
              value={form.descripcion}
              onChange={(e) => cambiar('descripcion', e.target.value)}
              disabled={subiendo}
            />
          </Campo>

          <Campo etiqueta="Categoría" error={errores.categoriaId}>
            <Select
              value={form.categoriaId}
              onChange={(v) => cambiar('categoriaId', v)}
              disabled={subiendo}
            >
              <option value="">Elige una categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </Select>
          </Campo>

          <div className="campo">
            <span className="campo__etiqueta">Plan</span>
            <div className="selector-plan" role="radiogroup" aria-label="Plan">
              {planes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={form.planId === String(p.id)}
                  className={
                    'selector-plan__opcion' +
                    (form.planId === String(p.id)
                      ? ' selector-plan__opcion--activa'
                      : '')
                  }
                  onClick={() => cambiar('planId', String(p.id))}
                  disabled={subiendo}
                >
                  {p.nombre.replace(/^Plan\s+/i, '')}
                </button>
              ))}
            </div>
            <span className="campo__ayuda">
              {quienLoVe(planElegido, planes)}
            </span>
            {errores.planId && (
              <span className="campo__mensaje">{errores.planId}</span>
            )}
          </div>

          <div className="publicar">
            <div>
              <strong>Publicar en la app</strong>
              <span>
                {form.publicado
                  ? 'Aparece en Reinicio al guardar.'
                  : 'Se guarda como borrador.'}
              </span>
            </div>
            <Interruptor
              activo={form.publicado}
              onCambiar={(v) => cambiar('publicado', v)}
              etiqueta="Publicar en la app"
              disabled={subiendo}
            />
          </div>

          {errorGeneral && (
            <p className="aviso-error" role="alert">
              {errorGeneral}
            </p>
          )}

          {subiendo ? (
            <div className="subida">
              <div className="subida__texto">
                <span>
                  {progreso < 100 ? `Subiendo ${progreso}%` : 'Guardando'}
                </span>
                {progreso < 100 && (
                  <button
                    type="button"
                    className="btn btn--fantasma btn--chico"
                    onClick={() => subida.current?.cancelar()}
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <div className="subida__barra">
                <span style={{ width: `${progreso}%` }} />
              </div>
            </div>
          ) : (
            <div className="formulario__botones">
              <button
                type="button"
                className="btn btn--fantasma"
                onClick={onCerrar}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn--primario"
                disabled={leyendo}
              >
                {editando ? 'Guardar cambios' : 'Subir contenido'}
              </button>
            </div>
          )}
        </div>
      </form>
    </Modal>
  )
}

function Campo({ etiqueta, error, children }) {
  return (
    <label className={'campo' + (error ? ' campo--error' : '')}>
      <span className="campo__etiqueta">{etiqueta}</span>
      {children}
      {error && <span className="campo__mensaje">{error}</span>}
    </label>
  )
}