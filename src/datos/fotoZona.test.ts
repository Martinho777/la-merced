import { beforeEach, describe, expect, it, vi } from 'vitest'

const llamadas: { tabla: string; accion: string; valor?: unknown }[] = []
let filasActualizadas: { slug: string }[] = [{ slug: 'fachada-principal' }]

vi.mock('@/datos/subida', () => ({ subirConProgreso: vi.fn(async () => undefined) }))
vi.mock('@/lib/storage', () => ({ urlPublica: (ruta: string) => `https://medios/${ruta}` }))
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (tabla: string) => ({
      insert: (valor: unknown) => {
        llamadas.push({ tabla, accion: 'insert', valor })
        return {
          select: () => ({ single: async () => ({ data: { id: 'medio-1' }, error: null }) }),
        }
      },
      update: (valor: unknown) => {
        llamadas.push({ tabla, accion: 'update', valor })
        return {
          eq: () => ({ select: async () => ({ data: filasActualizadas, error: null }) }),
        }
      },
      delete: () => {
        llamadas.push({ tabla, accion: 'delete' })
        return { eq: async () => ({ error: null }) }
      },
    }),
  },
}))

const { cambiarFotoDeZona, problemaDeFotoZona } = await import('@/datos/fotoZona')

const foto = {
  zonaSlug: 'fachada-principal',
  archivo: new Blob(['x'], { type: 'image/webp' }),
  tipo: 'image/webp',
  ancho: 1600,
  alto: 1200,
  descripcion: 'Fachada principal de La Merced',
}

beforeEach(() => {
  llamadas.length = 0
  filasActualizadas = [{ slug: 'fachada-principal' }]
})

describe('foto de una zona', () => {
  it('acepta WebP, JPG o PNG de cualquier proporción con descripción', () => {
    expect(problemaDeFotoZona({ tipo: 'image/jpeg', descripcion: 'Fachada' })).toBeNull()
    expect(problemaDeFotoZona({ tipo: 'image/png', descripcion: 'Interior' })).toBeNull()
  })

  it('rechaza otros formatos y pide la descripción', () => {
    expect(problemaDeFotoZona({ tipo: 'image/gif', descripcion: 'x' })).toBe('formato')
    expect(problemaDeFotoZona({ tipo: 'image/webp', descripcion: '  ' })).toBe('sinDescripcion')
  })

  it('registra la foto como medio y la pone en la zona', async () => {
    const url = await cambiarFotoDeZona(foto)
    expect(url).toMatch(/^https:\/\/medios\/fotos\/zona-fachada-principal-\d+\.webp$/)
    expect(llamadas[0]).toMatchObject({
      tabla: 'medios',
      accion: 'insert',
      valor: { tipo: 'foto', texto_alternativo: { es: 'Fachada principal de La Merced' } },
    })
    expect(llamadas[1]).toEqual({ tabla: 'zonas', accion: 'update', valor: { foto_id: 'medio-1' } })
  })

  it('sin permiso (ninguna fila cambia) borra el medio y avisa que solo el admin puede', async () => {
    filasActualizadas = []
    await expect(cambiarFotoDeZona(foto)).rejects.toThrow('solo un administrador')
    expect(llamadas.at(-1)).toEqual({ tabla: 'medios', accion: 'delete' })
  })
})
