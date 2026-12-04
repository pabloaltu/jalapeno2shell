// URL d'un média du bucket S3, servi par l'API (/api/media/…).
// Le chemin est relatif au dossier de l'environnement dans le bucket :
//   mediaUrl('salles/2012/robot.webp')  →  objet prod/salles/2012/robot.webp (ou preprod/…)
// En développement, Vite redirige /api vers le serveur local (npm run server).
const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/media/`

export function mediaUrl(path: string): string {
  return BASE + path.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
}
