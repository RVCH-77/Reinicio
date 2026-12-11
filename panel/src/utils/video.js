// Todo esto pasa en el navegador: así no hace falta instalar ffmpeg en el servidor.

// Dibuja el cuadro actual del <video> en un canvas y lo regresa como imagen JPG
export function capturarFotograma(video) {
  const ancho = Math.min(1280, video.videoWidth || 1280);
  const alto = Math.round(
    ancho * ((video.videoHeight || 720) / (video.videoWidth || 1280)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  canvas.getContext("2d").drawImage(video, 0, 0, ancho, alto);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
}

// Lee la duración del archivo y saca una miniatura automática (alrededor del 10% del video)
export function leerVideo(archivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo);
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1.5, video.duration * 0.1);
    };
    video.onseeked = async () => {
      const miniatura = await capturarFotograma(video);
      resolve({ url, duracionSeg: Math.round(video.duration), miniatura });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "El navegador no puede leer este video. Prueba con un MP4 (H.264).",
        ),
      );
    };
    video.src = url;
  });
}

export const formatoDuracion = (seg) => {
  const s = Math.round(seg || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
};

export const formatoPeso = (bytes) =>
  bytes > 1024 ** 3
    ? `${(bytes / 1024 ** 3).toFixed(1)} GB`
    : `${Math.max(1, Math.round(bytes / 1024 ** 2))} MB`;
