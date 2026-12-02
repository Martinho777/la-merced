import { describe, expect, it } from 'vitest'
import {
  ACERCAMIENTO_INICIAL,
  acotar,
  alternarZoom,
  enfocarPunto,
  escalas,
  escenaAPuntero,
  mismaVista,
  mover,
  punteroAEscena,
  reajustar,
  traerAVista,
  vistaInicial,
  zoomEn,
  type Lienzo,
  type Vista,
} from '@/visitante/gestos'

// Lienzo vertical típico: 328 × 480. La escena a escala 1 mide 328 × 164.
const lienzo = { ancho: 328, alto: 480 }
const { contener, cubrir, maxima } = escalas(lienzo)

describe('gestos del mapa', () => {
  it('en vertical, contener es escala 1 y cubrir llena el alto', () => {
    expect(contener).toBe(1)
    expect(cubrir).toBeCloseTo(480 / 164)
    expect(maxima).toBeCloseTo(cubrir * 3)
  })

  it('la vista inicial llena el lienzo un poco acercada, centrada en la fachada', () => {
    const vista = vistaInicial(lienzo)
    const escala = cubrir * ACERCAMIENTO_INICIAL
    expect(vista.escala).toBeCloseTo(escala)
    expect(vista.x).toBeCloseTo((328 - 328 * escala) / 2)
    expect(vista.y).toBeCloseTo((480 - 164 * escala) / 2)
  })

  it('desde la vista inicial ya se puede mover arriba y abajo', () => {
    const vista = vistaInicial(lienzo)
    expect(mover(vista, lienzo, 0, 30).y).toBeGreaterThan(vista.y)
    expect(mover(vista, lienzo, 0, -30).y).toBeLessThan(vista.y)
  })

  it('moverse no deja huecos: la fachada no se despega de los bordes', () => {
    const vista = vistaInicial(lienzo)
    const aLaDerecha = mover(vista, lienzo, 10000, 0)
    expect(aLaDerecha.x).toBe(0)
    const escala = cubrir * ACERCAMIENTO_INICIAL
    const aLaIzquierda = mover(vista, lienzo, -10000, 0)
    expect(aLaIzquierda.x).toBeCloseTo(328 - 328 * escala)
    // En vertical tampoco: ni el borde de arriba ni el de abajo se despegan.
    expect(mover(vista, lienzo, 0, 10000).y).toBeCloseTo(0)
    expect(mover(vista, lienzo, 0, -10000).y).toBeCloseTo(480 - 164 * escala)
  })

  it('pellizcar deja quieto el punto entre los dedos', () => {
    const vista = vistaInicial(lienzo)
    const punto = { x: 200, y: 240 }
    const antes = { x: (punto.x - vista.x) / vista.escala, y: (punto.y - vista.y) / vista.escala }
    const despues = zoomEn(vista, lienzo, punto, 1.5)
    expect(despues.escala).toBeCloseTo(vista.escala * 1.5)
    expect((punto.x - despues.x) / despues.escala).toBeCloseTo(antes.x)
    expect((punto.y - despues.y) / despues.escala).toBeCloseTo(antes.y)
  })

  it('el zoom no pasa de sus límites', () => {
    const vista = vistaInicial(lienzo)
    expect(zoomEn(vista, lienzo, { x: 0, y: 0 }, 100).escala).toBeCloseTo(maxima)
    expect(zoomEn(vista, lienzo, { x: 0, y: 0 }, 0.01).escala).toBeCloseTo(contener)
  })

  it('a escala "contener" la fachada entera se ve centrada', () => {
    const vista = acotar({ escala: contener, x: 50, y: 50 }, lienzo)
    expect(vista.x).toBe(0)
    expect(vista.y).toBeCloseTo((480 - 164) / 2)
  })

  it('el doble toque alterna entre la fachada entera y la vista que llena el lienzo', () => {
    const inicial = vistaInicial(lienzo)
    const entera = alternarZoom(inicial, lienzo, { x: 164, y: 240 })
    expect(entera.escala).toBeCloseTo(contener)
    const otraVez = alternarZoom(entera, lienzo, { x: 164, y: 240 })
    expect(otraVez.escala).toBeCloseTo(cubrir)
  })

  it('con un lienzo sin medir no divide entre cero', () => {
    expect(escalas({ ancho: 0, alto: 0 })).toEqual({ contener: 1, cubrir: 1, maxima: 1 })
  })
})

/** Dónde queda en el lienzo un punto de la escena (x e y de 0 a 1). */
function enPantalla(vista: Vista, lienzoActual: Lienzo, x: number, y: number) {
  return {
    x: vista.x + x * lienzoActual.ancho * vista.escala,
    y: vista.y + (y * lienzoActual.ancho * vista.escala) / 2,
  }
}

describe('zoom automático a un punto', () => {
  it('acerca y deja el punto en el centro del lienzo', () => {
    const inicial = vistaInicial(lienzo)
    const vista = enfocarPunto(inicial, lienzo, 0.5, 0.5)
    expect(vista.escala).toBeGreaterThan(inicial.escala)
    expect(enPantalla(vista, lienzo, 0.5, 0.5).x).toBeCloseTo(164)
    expect(enPantalla(vista, lienzo, 0.5, 0.5).y).toBeCloseTo(240)
  })

  it('no aleja si ya se estaba más cerca, ni pasa del máximo', () => {
    const cerca = zoomEn(vistaInicial(lienzo), lienzo, { x: 164, y: 240 }, 100)
    expect(enfocarPunto(cerca, lienzo, 0.5, 0.5).escala).toBeCloseTo(maxima)
  })

  it('un punto en una esquina sigue dentro del lienzo, sin dejar huecos', () => {
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [0.02, 0.97],
    ] as const) {
      const vista = enfocarPunto(vistaInicial(lienzo), lienzo, x, y)
      const punto = enPantalla(vista, lienzo, x, y)
      expect(punto.x).toBeGreaterThanOrEqual(-0.01)
      expect(punto.x).toBeLessThanOrEqual(lienzo.ancho + 0.01)
      expect(punto.y).toBeGreaterThanOrEqual(-0.01)
      expect(punto.y).toBeLessThanOrEqual(lienzo.alto + 0.01)
      expect(vista).toEqual(acotar(vista, lienzo))
    }
  })

  it('traerAVista no mueve un punto visible y centra uno que quedó fuera', () => {
    const vista = enfocarPunto(vistaInicial(lienzo), lienzo, 0.5, 0.5)
    expect(traerAVista(vista, lienzo, 0.5, 0.5)).toBe(vista)
    const traida = traerAVista(vista, lienzo, 0.2, 0.5)
    expect(traida.escala).toBe(vista.escala)
    expect(enPantalla(traida, lienzo, 0.2, 0.5).x).toBeCloseTo(164)
  })
})

describe('cambio de tamaño del lienzo', () => {
  it('conserva en el centro el mismo lugar de la fachada', () => {
    const vista = enfocarPunto(vistaInicial(lienzo), lienzo, 0.5, 0.5)
    const grande = { ancho: 500, alto: 800 }
    const ajustada = reajustar(vista, lienzo, grande)
    expect(enPantalla(ajustada, grande, 0.5, 0.5).x).toBeCloseTo(250)
    expect(enPantalla(ajustada, grande, 0.5, 0.5).y).toBeCloseTo(400)
    expect(ajustada).toEqual(acotar(ajustada, grande))
  })

  it('la vista inicial sigue siendo la inicial con el nuevo tamaño', () => {
    const grande = { ancho: 500, alto: 700 }
    expect(mismaVista(reajustar(vistaInicial(lienzo), lienzo, grande), vistaInicial(grande))).toBe(
      true,
    )
  })

  it('desde un lienzo sin medir parte de la vista inicial', () => {
    const ajustada = reajustar({ escala: 1, x: 0, y: 0 }, { ancho: 0, alto: 0 }, lienzo)
    expect(mismaVista(ajustada, vistaInicial(lienzo))).toBe(true)
  })
})

describe('conversión entre puntero y coordenadas de la ilustración', () => {
  // Escala 1: la escena mide 328 × 164 y queda centrada en vertical (y = 158).
  const sinZoom: Vista = { escala: 1, x: 0, y: 158 }

  it('esquina superior izquierda, centro y esquina inferior derecha', () => {
    expect(punteroAEscena(sinZoom, lienzo, { x: 0, y: 158 })).toEqual({ x: 0, y: 0 })
    expect(punteroAEscena(sinZoom, lienzo, { x: 164, y: 240 })).toEqual({ x: 0.5, y: 0.5 })
    expect(punteroAEscena(sinZoom, lienzo, { x: 328, y: 322 })).toEqual({ x: 1, y: 1 })
  })

  it('limita al intervalo de 0 a 1 lo que cae fuera de la ilustración', () => {
    expect(punteroAEscena(sinZoom, lienzo, { x: -50, y: 0 })).toEqual({ x: 0, y: 0 })
    expect(punteroAEscena(sinZoom, lienzo, { x: 900, y: 900 })).toEqual({ x: 1, y: 1 })
  })

  it('devuelve null con dimensiones, escala o puntero inválidos', () => {
    const p = { x: 10, y: 10 }
    expect(punteroAEscena(sinZoom, { ancho: 0, alto: 480 }, p)).toBeNull()
    expect(punteroAEscena(sinZoom, { ancho: 328, alto: 0 }, p)).toBeNull()
    expect(punteroAEscena(sinZoom, { ancho: -1, alto: 480 }, p)).toBeNull()
    expect(punteroAEscena(sinZoom, { ancho: Number.NaN, alto: 480 }, p)).toBeNull()
    expect(punteroAEscena({ ...sinZoom, escala: 0 }, lienzo, p)).toBeNull()
    expect(punteroAEscena(sinZoom, lienzo, { x: Number.NaN, y: 0 })).toBeNull()
    expect(escenaAPuntero(sinZoom, { ancho: 0, alto: 0 }, 0.5, 0.5)).toBeNull()
    expect(escenaAPuntero(sinZoom, lienzo, Number.NaN, 0.5)).toBeNull()
  })

  it('con zoom y desplazamiento apunta al mismo lugar de la fachada que el mapa', () => {
    const vista = acotar({ escala: 2.5, x: -300, y: -40 }, lienzo)
    // Un punto de la escena, llevado a píxeles como hace el mapa y de vuelta.
    const px = escenaAPuntero(vista, lienzo, 0.6, 0.4)
    expect(px).not.toBeNull()
    expect(punteroAEscena(vista, lienzo, px!)).toEqual({
      x: expect.closeTo(0.6, 10),
      y: expect.closeTo(0.4, 10),
    })
  })

  it('la conversión inversa recupera el puntero dentro de la ilustración', () => {
    const vista = vistaInicial(lienzo)
    for (const [x, y] of [
      [0.1, 0.9],
      [0.5, 0.5],
      [0.93, 0.07],
    ] as const) {
      const px = escenaAPuntero(vista, lienzo, x, y)!
      const vuelta = punteroAEscena(vista, lienzo, px)!
      expect(vuelta.x).toBeCloseTo(x, 10)
      expect(vuelta.y).toBeCloseTo(y, 10)
    }
  })

  it('coincide con el centrado de enfocarPunto: el punto enfocado queda en el centro del lienzo', () => {
    const vista = enfocarPunto(vistaInicial(lienzo), lienzo, 0.5, 0.5)
    expect(punteroAEscena(vista, lienzo, { x: lienzo.ancho / 2, y: lienzo.alto / 2 })).toEqual({
      x: expect.closeTo(0.5, 10),
      y: expect.closeTo(0.5, 10),
    })
  })
})
