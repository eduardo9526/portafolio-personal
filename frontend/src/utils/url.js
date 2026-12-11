/**
 * Devuelve la URL solo si es absoluta y usa http:// o https://.
 * Cualquier otra cosa (javascript:, data:, vbscript:, rutas raras, texto vacío) devuelve undefined,
 * así React no pone ese valor en href/src. El backend también valida estas URLs al guardarlas.
 */
export function urlSegura(url) {
  if (typeof url !== 'string' || url.trim() === '') return undefined;
  try {
    const u = new URL(url.trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : undefined;
  } catch {
    return undefined;
  }
}
