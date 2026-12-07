/**
 * Convierte un enlace de YouTube en la URL que acepta un <iframe>.
 *   https://www.youtube.com/watch?v=ID  -> https://www.youtube-nocookie.com/embed/ID
 *   https://youtu.be/ID                 -> https://www.youtube-nocookie.com/embed/ID
 *   https://www.youtube.com/embed/ID    -> se deja con el dominio sin cookies
 * youtube-nocookie.com no guarda cookies de seguimiento hasta que se reproduce el video.
 * Devuelve '' si la URL está vacía o no se reconoce.
 */
export function urlEmbebida(url) {
  if (!url) return '';
  const patrones = [
    /youtube\.com\/watch\?(?:.*&)?v=([\w-]{6,})/,
    /youtu\.be\/([\w-]{6,})/,
    /youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/,
  ];
  for (const patron of patrones) {
    const encontrado = url.match(patron);
    if (encontrado) return `https://www.youtube-nocookie.com/embed/${encontrado[1]}`;
  }
  return '';
}
