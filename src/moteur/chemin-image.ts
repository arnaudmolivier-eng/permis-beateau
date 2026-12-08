// Un chemin de bucket valide : lettres, chiffres, points, tirets, sous-dossiers, se termine par une image
export function cheminImageValide(c: string) {
  return /^https:\/\//i.test(c) || /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*\.(png|jpe?g|webp|svg)$/i.test(c)
}
