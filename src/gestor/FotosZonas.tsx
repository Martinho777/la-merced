import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, ImageUp } from 'lucide-react'
import { fotoLocalDeZona } from '@/assets/zonas'
import { Boton } from '@/componentes/Boton'
import { cambiarFotoDeZona, problemaDeFotoZona, TIPOS_FOTO_ZONA } from '@/datos/fotoZona'
import { obtenerZonas, type ResumenZona } from '@/datos/zonas'
import { Campo } from '@/gestor/componentes/Campo'
import { marcarCambiosSinPublicar } from '@/gestor/publicacionPendiente'

type Imagen = { archivo: File; ancho: number; alto: number }

/** Lee el tamaño real de la imagen elegida (null si el navegador no puede abrirla). */
async function medirImagen(archivo: File): Promise<Imagen | null> {
  try {
    const mapa = await createImageBitmap(archivo)
    const imagen = { archivo, ancho: mapa.width, alto: mapa.height }
    mapa.close()
    return imagen
  } catch {
    return null
  }
}

/** La foto que ve hoy el visitante en «Elige tu zona»: la subida, o la que trae la app. */
function fotoActual(zona: ResumenZona): string | null {
  return zona.foto?.url ?? fotoLocalDeZona(zona.slug)?.webp ?? null
}

/**
 * «Fotos de las zonas» (solo admin): la foto de cada zona en el selector del visitante. Una fila por
 * zona, con su foto actual y «Cambiar foto», que abre ahí mismo un formulario corto.
 */
export function FotosZonas({ nombreZona }: { nombreZona: (slug: string) => string }) {
  const { t } = useTranslation('gestor')
  const [zonas, setZonas] = useState<ResumenZona[] | null>(null)
  const [errorCarga, setErrorCarga] = useState(false)
  const [abierta, setAbierta] = useState<string | null>(null)
  const [listo, setListo] = useState<string | null>(null)

  useEffect(() => {
    let vigente = true
    obtenerZonas()
      .then((lista) => vigente && setZonas(lista))
      .catch(() => vigente && setErrorCarga(true))
    return () => {
      vigente = false
    }
  }, [])

  return (
    <div className="gestor__grupo fotos-zonas">
      <h2 className="gestor__subtitulo texto-heading">{t('fotosZonas.titulo')}</h2>
      <p className="gestor__texto texto-small">{t('fotosZonas.texto')}</p>
      {errorCarga && (
        <p className="gestor__error texto-small" role="alert">
          {t('fotosZonas.errorCarga')}
        </p>
      )}
      {!zonas && !errorCarga && <p className="gestor__texto texto-small">{t('comun.cargando')}</p>}
      {zonas && (
        <ul className="fotos-zonas__lista">
          {zonas.map((zona) => {
            const url = fotoActual(zona)
            return (
              <li key={zona.slug} className="fotos-zonas__zona">
                <div className="fotos-zonas__fila">
                  {url ? (
                    <img className="fotos-zonas__miniatura" src={url} alt="" />
                  ) : (
                    <span className="fotos-zonas__miniatura fotos-zonas__miniatura--vacia">
                      <Image aria-hidden="true" />
                    </span>
                  )}
                  <div className="fotos-zonas__datos">
                    <p className="texto-body-strong">{nombreZona(zona.slug)}</p>
                    <p className="gestor__texto texto-small">
                      {zona.foto
                        ? t('fotosZonas.propia')
                        : url
                          ? t('fotosZonas.deLaApp')
                          : t('fotosZonas.sinFoto')}
                    </p>
                    {listo === zona.slug && (
                      <p className="gestor__texto texto-small" role="status">
                        {t('fotosZonas.listo')}
                      </p>
                    )}
                  </div>
                  {abierta !== zona.slug && (
                    <Boton
                      tamano="sm"
                      variante="secundario"
                      icono={ImageUp}
                      onClick={() => {
                        setAbierta(zona.slug)
                        setListo(null)
                      }}
                    >
                      {t('fotosZonas.cambiar')}
                    </Boton>
                  )}
                </div>
                {abierta === zona.slug && (
                  <FormularioFoto
                    zona={zona.slug}
                    nombreZona={nombreZona(zona.slug)}
                    alCancelar={() => setAbierta(null)}
                    alCambiar={(urlNueva, descripcion) => {
                      setZonas((actuales) =>
                        (actuales ?? []).map((z) =>
                          z.slug === zona.slug
                            ? {
                                ...z,
                                foto: { url: urlNueva, textoAlternativo: { es: descripcion } },
                              }
                            : z,
                        ),
                      )
                      setAbierta(null)
                      setListo(zona.slug)
                    }}
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function FormularioFoto({
  zona,
  nombreZona,
  alCancelar,
  alCambiar,
}: {
  zona: string
  nombreZona: string
  alCancelar: () => void
  alCambiar: (url: string, descripcion: string) => void
}) {
  const { t } = useTranslation('gestor')
  const [imagen, setImagen] = useState<Imagen | null>(null)
  const [ilegible, setIlegible] = useState(false)
  const [descripcion, setDescripcion] = useState('')
  const [avance, setAvance] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const problema = imagen ? problemaDeFotoZona({ tipo: imagen.archivo.type, descripcion }) : null
  const subiendo = avance !== null

  async function subir() {
    if (!imagen || problema) return
    setAvance(0)
    setError(null)
    try {
      const url = await cambiarFotoDeZona(
        {
          zonaSlug: zona,
          archivo: imagen.archivo,
          tipo: imagen.archivo.type,
          ancho: imagen.ancho,
          alto: imagen.alto,
          descripcion,
        },
        setAvance,
      )
      marcarCambiosSinPublicar()
      alCambiar(url, descripcion.trim())
    } catch (e) {
      setError(t('fotosZonas.error', { mensaje: (e as Error).message }))
      setAvance(null)
    }
  }

  return (
    <form
      className="ubicacion__mapa ubicacion__mapa--abierto"
      onSubmit={(evento) => {
        evento.preventDefault()
        void subir()
      }}
    >
      <h3 className="gestor__subtitulo texto-body-strong">
        {t('fotosZonas.tituloFormulario', { zona: nombreZona })}
      </h3>
      <p className="gestor__texto texto-small">{t('fotosZonas.ayuda')}</p>
      <Campo
        etiqueta={t('fotosZonas.archivo')}
        type="file"
        accept={Object.keys(TIPOS_FOTO_ZONA).join(',')}
        disabled={subiendo}
        error={
          ilegible
            ? t('fotosZonas.problema.ilegible')
            : problema === 'formato'
              ? t('fotosZonas.problema.formato')
              : undefined
        }
        onChange={async (evento) => {
          const archivo = evento.target.files?.[0]
          setError(null)
          if (!archivo) {
            setImagen(null)
            return
          }
          const medida = await medirImagen(archivo)
          setIlegible(medida === null)
          setImagen(medida)
        }}
      />
      <Campo
        etiqueta={t('fotosZonas.descripcion')}
        ayuda={t('fotosZonas.descripcionAyuda')}
        value={descripcion}
        disabled={subiendo}
        error={problema === 'sinDescripcion' ? t('fotosZonas.problema.sinDescripcion') : undefined}
        onChange={(evento) => setDescripcion(evento.target.value)}
      />
      {subiendo && (
        <p className="gestor__texto texto-small" role="status">
          {t('fotosZonas.subiendo', { porcentaje: Math.round((avance ?? 0) * 100) })}
        </p>
      )}
      {error && (
        <p className="gestor__error texto-small" role="alert">
          {error}
        </p>
      )}
      <div className="gestor__pestanas">
        <Boton
          type="submit"
          tamano="sm"
          cargando={subiendo}
          disabled={!imagen || problema !== null}
        >
          {t('fotosZonas.subir')}
        </Boton>
        <Boton
          type="button"
          tamano="sm"
          variante="secundario"
          disabled={subiendo}
          onClick={alCancelar}
        >
          {t('fotosZonas.cancelar')}
        </Boton>
      </div>
    </form>
  )
}
