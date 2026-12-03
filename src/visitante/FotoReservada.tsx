import { Image as IconoImagen } from 'lucide-react'
import type { ImagenPunto } from '@/datos/puntos'

type Props = {
  imagen: ImagenPunto | null
  /** Clase del marco, que define sus dimensiones. */
  className: string
}

/**
 * Espacio de una fotografía. Sin imagen conserva dimensiones, borde y fondo, con un icono de foto
 * para que se lea como un espacio reservado y no como un error; cuando los datos traen una ruta, la
 * muestra encima del icono. Si la imagen falla, se oculta y vuelve a verse el icono.
 */
export function FotoReservada({ imagen, className }: Props) {
  return (
    <div className={`foto-reservada ${className}`}>
      <IconoImagen className="foto-reservada__icono" aria-hidden="true" />
      {imagen?.url && (
        <img
          className="foto-reservada__imagen"
          src={imagen.url}
          alt={imagen.textoAlternativo}
          decoding="async"
          loading="lazy"
          onError={(evento) => {
            evento.currentTarget.hidden = true
          }}
        />
      )}
    </div>
  )
}
