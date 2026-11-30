// Fotos de un punto en el gestor: la foto del detalle (pantalla de confirmación) y las fotos
// históricas (galería de la ficha). El archivo va al bucket "medios" (carpeta fotos/) y sus datos a la
// tabla medios, que es lo que lee la app del visitante (src/datos/puntos.ts → mediosDePunto).

import { BUCKET_MEDIOS, urlPublica } from '@/lib/storage'
import { supabase } from '@/lib/supabase'
import type { Json } from '@/lib/tipos-db'

export type TipoFoto = 'foto' | 'foto_historica'

/**
 * Datos editables de una foto. El texto alternativo en español es obligatorio (accesibilidad); en inglés
 * y kaqchikel es opcional (sin él, la app muestra el de español).
 */
export type DatosFoto = {
  textoAlternativoEs: string
  textoAlternativoEn: string
  textoAlternativoCak: string
  credito: string
  fechaOriginal: string
  derechos: string
}

export type FotoGestor = DatosFoto & {
  id: string
  tipo: TipoFoto
  ruta: string
  url: string
  orden: number
}

/** Archivo ya preparado para subir (reducido, en WebP o JPEG) con sus medidas. */
export type ImagenPreparada = {
  archivo: Blob
  tipoMime: 'image/webp' | 'image/jpeg'
  ancho: number
  alto: number
}

type FilaMedio = {
  id: string
  tipo: string
  ruta: string
  orden: number
  credito: string | null
  fecha_original: string | null
  derechos: string | null
  texto_alternativo: Json
}

const COLUMNAS = 'id, tipo, ruta, orden, credito, fecha_original, derechos, texto_alternativo'

/** Idiomas del texto alternativo y el campo del formulario de cada uno. */
const CAMPO_ALT = {
  es: 'textoAlternativoEs',
  en: 'textoAlternativoEn',
  cak: 'textoAlternativoCak',
} as const satisfies Record<string, keyof DatosFoto>

/** Los textos guardados como objeto { idioma: texto }; lo que no sea texto se ignora. */
function textosDe(textos: Json | undefined): Record<string, string> {
  if (typeof textos !== 'object' || textos === null || Array.isArray(textos)) return {}
  return Object.fromEntries(
    Object.entries(textos).filter((par): par is [string, string] => typeof par[1] === 'string'),
  )
}

const textoDe = (textos: Json, idioma: keyof typeof CAMPO_ALT) => textosDe(textos)[idioma] ?? ''

function fotoGestor(fila: FilaMedio): FotoGestor {
  return {
    id: fila.id,
    tipo: fila.tipo === 'foto' ? 'foto' : 'foto_historica',
    ruta: fila.ruta,
    url: urlPublica(fila.ruta),
    orden: fila.orden,
    credito: fila.credito ?? '',
    fechaOriginal: fila.fecha_original ?? '',
    derechos: fila.derechos ?? '',
    textoAlternativoEs: textoDe(fila.texto_alternativo, 'es'),
    textoAlternativoEn: textoDe(fila.texto_alternativo, 'en'),
    textoAlternativoCak: textoDe(fila.texto_alternativo, 'cak'),
  }
}

/**
 * Columnas de la tabla medios a partir de los datos del formulario. `guardado` es el texto alternativo que
 * ya tiene la foto: se conserva lo que el formulario no maneja (p. ej. un idioma que llegó por la
 * importación), y un idioma que se vació en el formulario se quita.
 */
export function columnasDe(datos: DatosFoto, guardado?: Json) {
  const opcional = (texto: string) => texto.trim() || null
  const textoAlternativo = textosDe(guardado)
  for (const [idioma, campo] of Object.entries(CAMPO_ALT)) {
    const texto = datos[campo].trim()
    if (texto) textoAlternativo[idioma] = texto
    else delete textoAlternativo[idioma]
  }
  return {
    texto_alternativo: textoAlternativo,
    credito: opcional(datos.credito),
    fecha_original: opcional(datos.fechaOriginal),
    derechos: opcional(datos.derechos),
  }
}

/** Ruta única dentro del bucket, p. ej. fotos/punto-de-prueba-historica-1762560000000.webp. */
export function rutaNueva(
  slugPunto: string,
  tipo: TipoFoto,
  tipoMime: ImagenPreparada['tipoMime'],
  ahora = Date.now(),
): string {
  const sufijo = tipo === 'foto' ? 'detalle' : 'historica'
  const extension = tipoMime === 'image/webp' ? 'webp' : 'jpg'
  return `fotos/${slugPunto}-${sufijo}-${ahora}.${extension}`
}

/** Fotos del punto: la del detalle primero y luego las históricas, en su orden. */
export async function listarFotosPunto(idPunto: string): Promise<FotoGestor[]> {
  const { data, error } = await supabase
    .from('medios')
    .select(COLUMNAS)
    .eq('punto_id', idPunto)
    .in('tipo', ['foto', 'foto_historica'])
    .order('orden', { ascending: true })

  if (error) throw new Error(`No se pudieron leer las fotos: ${error.message}`)
  return data
    .map(fotoGestor)
    .sort((a, b) => Number(a.tipo === 'foto_historica') - Number(b.tipo === 'foto_historica'))
}

/**
 * Sube la imagen al bucket y registra la foto. Si el registro falla, borra el archivo subido para no
 * dejar huérfanos. La foto del detalle es una sola: la anterior se borra al subir la nueva.
 */
export async function subirFoto(
  punto: { id: string; slug: string },
  tipo: TipoFoto,
  imagen: ImagenPreparada,
  datos: DatosFoto,
  orden: number,
  anterior: FotoGestor | null = null,
): Promise<FotoGestor> {
  if (!datos.textoAlternativoEs.trim()) {
    throw new Error('La foto necesita un texto alternativo en español.')
  }

  const ruta = rutaNueva(punto.slug, tipo, imagen.tipoMime)
  const subida = await supabase.storage
    .from(BUCKET_MEDIOS)
    .upload(ruta, imagen.archivo, { contentType: imagen.tipoMime })
  if (subida.error) throw new Error(`No se pudo subir la imagen: ${subida.error.message}`)

  const { data, error } = await supabase
    .from('medios')
    .insert({
      ...columnasDe(datos),
      tipo,
      ruta,
      punto_id: punto.id,
      orden,
      ancho: imagen.ancho,
      alto: imagen.alto,
      peso_bytes: imagen.archivo.size,
    })
    .select(COLUMNAS)
    .single()

  if (error) {
    await supabase.storage.from(BUCKET_MEDIOS).remove([ruta])
    throw new Error(`No se pudo registrar la foto: ${error.message}`)
  }

  if (anterior) await borrarFoto(anterior)
  return fotoGestor(data)
}

/** Guarda los datos de una foto (créditos, fecha, derechos y textos alternativos). */
export async function actualizarFoto(id: string, datos: DatosFoto): Promise<FotoGestor> {
  if (!datos.textoAlternativoEs.trim()) {
    throw new Error('La foto necesita un texto alternativo en español.')
  }
  // Lo guardado ahora (no lo que se leyó al abrir): así no se pierde un idioma agregado mientras tanto.
  const actual = await supabase.from('medios').select('texto_alternativo').eq('id', id).single()
  if (actual.error) {
    throw new Error(`No se pudieron guardar los datos de la foto: ${actual.error.message}`)
  }
  const { data, error } = await supabase
    .from('medios')
    .update(columnasDe(datos, actual.data.texto_alternativo))
    .eq('id', id)
    .select(COLUMNAS)
    .single()

  if (error) throw new Error(`No se pudieron guardar los datos de la foto: ${error.message}`)
  return fotoGestor(data)
}

/** Borra el registro de la foto y su archivo del bucket. */
export async function borrarFoto(foto: Pick<FotoGestor, 'id' | 'ruta'>): Promise<void> {
  const { error } = await supabase.from('medios').delete().eq('id', foto.id)
  if (error) throw new Error(`No se pudo borrar la foto: ${error.message}`)

  const { error: errorArchivo } = await supabase.storage.from(BUCKET_MEDIOS).remove([foto.ruta])
  if (errorArchivo) throw new Error(`No se pudo borrar el archivo: ${errorArchivo.message}`)
}
