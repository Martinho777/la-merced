// Prepara el fondo de papel (papiro) de las pantallas del visitante desde su original, sin cambiar
// su color ni su textura (ilustraciones-originales/Textura de pergamino envejecido.png):
//
//   src/assets/fondos/papiro.webp
//
// Los colores de texto del sistema de diseño se ajustaron para este papel: su zona más oscura
// (promediada con un desenfoque de 2 px, el ancho de un trazo de letra) debe tener luminancia
// ≥ LUMINANCIA_MINIMA para que todos los pares de docs/diseno/contraste.md sigan en AA. El script falla
// si un papel nuevo es más oscuro: en ese caso hay que volver a medir esos pares.
//
// Uso: node scripts/preparar-papiro.mjs

import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const raiz = (ruta) => fileURLToPath(new URL(`../${ruta}`, import.meta.url))
const ORIGEN = raiz('ilustraciones-originales/Textura de pergamino envejecido.png')
const DESTINO = raiz('src/assets/fondos/')

const LUMINANCIA_MINIMA = 0.69
const CALIDAD = 80

const aLineal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

const webp = await sharp(ORIGEN).removeAlpha().webp({ quality: CALIDAD }).toBuffer()

// Se mide el WebP ya comprimido: la compresión también mueve los tonos.
const borrosa = await sharp(webp).blur(2).raw().toBuffer()
let minima = 1
for (let i = 0; i < borrosa.length; i += 3) {
  const [r, g, b] = [0, 1, 2].map((c) => aLineal(borrosa[i + c] / 255))
  minima = Math.min(minima, 0.2126 * r + 0.7152 * g + 0.0722 * b)
}
if (minima < LUMINANCIA_MINIMA) {
  throw new Error(
    `El papel es demasiado oscuro: zona más oscura ${minima.toFixed(3)}, mínimo ${LUMINANCIA_MINIMA}.`,
  )
}

await mkdir(DESTINO, { recursive: true })
await sharp(webp).toFile(DESTINO + 'papiro.webp')
console.log(
  `Escrito papiro.webp (${(webp.length / 1024).toFixed(0)} KB): zona más oscura ${minima.toFixed(3)} ` +
    `(mínimo ${LUMINANCIA_MINIMA}).`,
)
