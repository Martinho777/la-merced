import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TextoEscrito } from '@/componentes/TextoEscrito'

describe('texto a máquina', () => {
  it('da el texto completo a los lectores de pantalla y oculta las letras que van saliendo', () => {
    const html = renderToStaticMarkup(<TextoEscrito texto="Elige tu idioma" />)
    expect(html).toContain('<span class="visualmente-oculto">Elige tu idioma</span>')
    expect(html).toContain('class="texto-escrito" aria-hidden="true"')
  })

  it('reserva el lugar de todo el texto desde el inicio (el renglón no salta)', () => {
    const html = renderToStaticMarkup(<TextoEscrito texto="Toca el punto 7." />)
    expect(html).toContain('<span class="texto-escrito__resto">Toca el punto 7.</span>')
  })
})
