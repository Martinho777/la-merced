import { describe, expect, it } from 'vitest'
import { elegirPoseSenalar, POSES_SENALAR } from '@/visitante/poseSenalar'

describe('pose de señalar', () => {
  it('elige entre todas las variaciones', () => {
    const vistas = new Set([0, 0.3, 0.6, 0.99].map((n) => elegirPoseSenalar(null, () => n)))
    expect(vistas).toEqual(new Set(POSES_SENALAR))
  })

  it('nunca repite la anterior', () => {
    for (const anterior of POSES_SENALAR) {
      for (const n of [0, 0.25, 0.5, 0.75, 0.999]) {
        expect(elegirPoseSenalar(anterior, () => n)).not.toBe(anterior)
      }
    }
  })
})
