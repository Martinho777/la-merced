import { useEffect, useState } from 'react'
import { duracionHabla } from '@/componentes/Santi/habla'
import { useMovimientoReducido } from '@/visitante/movimiento'
import './TextoEscrito.css'

/**
 * Texto que aparece letra a letra, como a máquina, en lo que tarda Santi en decirlo
 * (`duracionHabla`): úsalo junto a un `SantiAnimado` que hable con `duracionHablaMs={duracionHabla(texto)}`.
 *
 * - Para volver a escribir cuando cambia el texto, dale `key={texto}`.
 * - Los lectores de pantalla reciben el texto completo una vez; las letras que van saliendo no se anuncian.
 * - El resto del texto ocupa su lugar (invisible) desde el principio: el renglón no salta ni se reacomoda.
 * - Con movimiento reducido se ve entero desde el inicio.
 * - `activo={false}` lo deja sin escribir (p. ej. hasta que se ve en pantalla); `retrasoMs` espera antes de
 *   empezar (lo mismo que `retrasoHablaMs` de Santi).
 */
export function TextoEscrito({
  texto,
  activo = true,
  retrasoMs = 0,
}: {
  texto: string
  activo?: boolean
  retrasoMs?: number
}) {
  const reducido = useMovimientoReducido()
  const letras = [...texto]
  const [escritas, setEscritas] = useState(0)

  useEffect(() => {
    if (reducido || !activo) return
    const total = [...texto].length
    const porLetra = duracionHabla(texto) / Math.max(total, 1)
    const inicio = performance.now() + retrasoMs
    let cuadro = requestAnimationFrame(function escribir(ahora) {
      if (ahora >= inicio) {
        const n = Math.min(total, Math.floor((ahora - inicio) / porLetra) + 1)
        setEscritas(n)
        if (n >= total) return
      }
      cuadro = requestAnimationFrame(escribir)
    })
    return () => cancelAnimationFrame(cuadro)
  }, [texto, reducido, activo, retrasoMs])

  const visibles = reducido ? letras.length : escritas

  return (
    <>
      <span className="visualmente-oculto">{texto}</span>
      <span className="texto-escrito" aria-hidden="true">
        {letras.slice(0, visibles).join('')}
        <span className="texto-escrito__resto">{letras.slice(visibles).join('')}</span>
      </span>
    </>
  )
}
