// Cambiar la foto de una zona (la del selector «Elige tu zona») desde el gestor. Solo el admin puede
// (RLS de zonas: «admin gestiona zonas»); subir el archivo y crear el medio lo puede cualquier persona
// del equipo. Es aparte de la ilustración del mapa (src/datos/mapas.ts): no exige proporción, la
// tarjeta la recorta.

import { subirConProgreso } from '@/datos/subida'
import { urlPublica } from '@/lib/storage'
import { supabase } from '@/lib/supabase'

export const TIPOS_FOTO_ZONA: Readonly<Record<string, string>> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

export type ProblemaFotoZona = 'formato' | 'sinDescripcion'

/** Por qué una imagen no sirve como foto de zona, o null si sirve. */
export function problemaDeFotoZona(foto: {
  tipo: string
  descripcion: string
}): ProblemaFotoZona | null {
  if (!TIPOS_FOTO_ZONA[foto.tipo]) return 'formato'
  if (!foto.descripcion.trim()) return 'sinDescripcion'
  return null
}

export type FotoZonaNueva = {
  zonaSlug: string
  archivo: Blob
  tipo: string
  ancho: number
  alto: number
  /** Texto alternativo en español (la base lo exige para las fotos). */
  descripcion: string
}

/**
 * Sube la foto, la registra como medio `foto` y la pone como foto de la zona. Lanza un `Error` en
 * español si algo falla; si la zona no se pudo cambiar, borra el medio recién creado. Devuelve la URL
 * pública de la foto nueva.
 */
export async function cambiarFotoDeZona(
  foto: FotoZonaNueva,
  alAvanzar?: (fraccion: number) => void,
): Promise<string> {
  const problema = problemaDeFotoZona(foto)
  if (problema) throw new Error(`La imagen no sirve como foto de la zona (${problema}).`)

  const ruta = `fotos/zona-${foto.zonaSlug}-${Date.now()}.${TIPOS_FOTO_ZONA[foto.tipo]}`
  await subirConProgreso(ruta, foto.archivo, foto.tipo, alAvanzar)

  const { data: medio, error: errorMedio } = await supabase
    .from('medios')
    .insert({
      tipo: 'foto',
      ruta,
      texto_alternativo: { es: foto.descripcion.trim() },
      ancho: foto.ancho,
      alto: foto.alto,
      peso_bytes: foto.archivo.size,
    })
    .select('id')
    .single()
  if (errorMedio) throw new Error(`No se pudo registrar la foto: ${errorMedio.message}`)

  const { data: zonas, error: errorZona } = await supabase
    .from('zonas')
    .update({ foto_id: medio.id })
    .eq('slug', foto.zonaSlug)
    .select('slug')

  if (errorZona || zonas.length === 0) {
    // Sin permiso la base no da error: no cambia ninguna fila. No se deja un medio suelto.
    await supabase.from('medios').delete().eq('id', medio.id)
    throw new Error(
      errorZona
        ? `No se pudo cambiar la foto: ${errorZona.message}`
        : 'No se pudo cambiar la foto: solo un administrador puede hacerlo.',
    )
  }
  return urlPublica(ruta)
}
