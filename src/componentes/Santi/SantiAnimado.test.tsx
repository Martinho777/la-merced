import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SantiAnimado } from '@/componentes/Santi/SantiAnimado'

const poses = (html: string) => [...html.matchAll(/data-pose="([^"]+)"/g)].map((m) => m[1])

describe('Santi animado', () => {
  it('en reposo solo carga su pose', () => {
    expect(poses(renderToStaticMarkup(<SantiAnimado pose="wave" animacion="reposo" />))).toEqual([
      'wave',
    ])
  })

  it('carga desde el inicio los cuadros de lo que puede llegar a hacer, sin repetirlos', () => {
    const html = renderToStaticMarkup(
      <SantiAnimado pose="idle" animacion="reposo" preparar={['habla', 'celebracion']} />,
    )
    expect(poses(html)).toEqual(['idle', 'talk-0', 'talk-1', 'talk-2', 'talk-3', 'talk-o', 'hop'])
  })

  it('al volar carga los tres cuadros del aleteo, sin repetir el del medio', () => {
    const html = renderToStaticMarkup(<SantiAnimado pose="fly-joy" animacion="vuelo" />)
    expect(poses(html)).toEqual(['fly-joy', 'fly-joy-2', 'fly-joy-3'])
  })

  it('la cabeza habla con los cuadros de la cabeza, no con los del cuerpo', () => {
    const html = renderToStaticMarkup(
      <SantiAnimado pose="head-smile" animacion="habla" duracionHablaMs={1500} />,
    )
    expect(poses(html)).toEqual([
      'head-smile',
      'head-talk-closed',
      'head-talk-1',
      'head-talk-2',
      'head-talk-3',
    ])
  })

  it('volando habla con el pico del vuelo, sin pasar al cuerpo de pie', () => {
    const html = renderToStaticMarkup(
      <SantiAnimado pose="fly-joy" animacion="reposo" preparar={['habla', 'celebracion']} />,
    )
    expect(poses(html)).toEqual(['fly-joy', 'fly-joy-talk-closed', 'fly-joy-talk-mid', 'hop'])
  })

  it('es decorativo: imágenes sin texto alternativo y confeti oculto a lectores de pantalla', () => {
    const html = renderToStaticMarkup(<SantiAnimado pose="wave" animacion="celebracion" />)
    expect(html.match(/alt=""/g)?.length).toBe(poses(html).length)
    expect(html).toContain('class="santi-animado__confeti" aria-hidden="true"')
  })
})
