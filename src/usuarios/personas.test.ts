// Lógica de las cuentas del gestor (api/usuarios.ts) con Supabase simulado: quién puede, qué se
// valida y qué responde. No prueba la base real.

import { describe, expect, it, vi } from 'vitest'
import {
  CorreoYaRegistrado,
  crearPersona,
  generarContrasenaTemporal,
  listarPersonas,
  PersonaNoExiste,
  restablecerContrasena,
  validarNuevaPersona,
  type Persona,
  type PuertosPersonas,
} from '@/usuarios/personas'

const ROLES: Record<string, 'editor' | 'revisor' | 'admin' | null> = {
  'token-admin': 'admin',
  'token-editor': 'editor',
  'token-revisor': 'revisor',
  'token-sin-rol': null,
}

const persona = (nombre: string, correo: string): Persona => ({
  id: correo,
  correo,
  nombre,
  rol: 'editor',
  debeCambiarClave: false,
  ultimoAcceso: null,
})

function puertos(cambios: Partial<PuertosPersonas> = {}): PuertosPersonas {
  return {
    configurado: true,
    rolDe: async (token) => (token in ROLES ? ROLES[token] : undefined),
    listar: async () => [persona('Zoila', 'z@x.gt'), persona('Ángel', 'a@x.gt')],
    crear: vi.fn(async () => ({ id: 'nuevo' })),
    restablecer: vi.fn(async () => {}),
    contrasenaTemporal: () => 'abcd-efgh-jkmn',
    ...cambios,
  }
}

const valida = { nombre: ' Ana López ', correo: ' Ana@Ejemplo.GT ', rol: 'revisor' }

describe('quién puede administrar las cuentas', () => {
  it('sin token o con una sesión inválida responde 401', async () => {
    expect((await listarPersonas(null, puertos())).estado).toBe(401)
    expect((await listarPersonas('token-falso', puertos())).estado).toBe(401)
  })

  it.each(['token-editor', 'token-revisor', 'token-sin-rol'])(
    '%s recibe 403 y no se crea nada',
    async (token) => {
      const p = puertos()
      const r = await crearPersona(token, valida, p)
      expect(r.estado).toBe(403)
      expect(p.crear).not.toHaveBeenCalled()
      expect((await restablecerContrasena(token, 'u1', p)).estado).toBe(403)
      expect(p.restablecer).not.toHaveBeenCalled()
    },
  )

  it('sin la clave de administración en el servidor responde 503 sinConfigurar', async () => {
    const r = await listarPersonas('token-admin', puertos({ configurado: false }))
    expect(r.estado).toBe(503)
    expect(r.cuerpo).toMatchObject({ ok: false, codigo: 'sinConfigurar' })
  })

  it('un editor no se entera de si el servidor está configurado', async () => {
    const r = await listarPersonas('token-editor', puertos({ configurado: false }))
    expect(r.estado).toBe(403)
  })
})

describe('crear una cuenta', () => {
  it('el admin la crea con el rol elegido y recibe la contraseña temporal', async () => {
    const p = puertos()
    const r = await crearPersona('token-admin', valida, p)
    expect(r).toEqual({
      estado: 201,
      cuerpo: { ok: true, id: 'nuevo', contrasena: 'abcd-efgh-jkmn' },
    })
    expect(p.crear).toHaveBeenCalledWith({
      nombre: 'Ana López',
      correo: 'ana@ejemplo.gt',
      rol: 'revisor',
      contrasena: 'abcd-efgh-jkmn',
    })
  })

  it('un correo ya registrado responde 409 yaExiste', async () => {
    const p = puertos({
      crear: async () => {
        throw new CorreoYaRegistrado()
      },
    })
    const r = await crearPersona('token-admin', valida, p)
    expect(r.estado).toBe(409)
    expect(r.cuerpo).toMatchObject({ codigo: 'yaExiste' })
  })

  it('datos inválidos responden 400 sin tocar Supabase', async () => {
    const p = puertos()
    const r = await crearPersona('token-admin', { ...valida, rol: 'superadmin' }, p)
    expect(r.estado).toBe(400)
    expect(p.crear).not.toHaveBeenCalled()
  })
})

describe('validar una persona nueva', () => {
  it('limpia espacios y pasa el correo a minúsculas', () => {
    expect(validarNuevaPersona(valida)).toEqual({
      ok: true,
      datos: { nombre: 'Ana López', correo: 'ana@ejemplo.gt', rol: 'revisor' },
    })
  })

  it.each([
    [{ ...valida, nombre: '  ' }, 'Falta el nombre.'],
    [{ ...valida, correo: 'ana@' }, 'El correo no es válido.'],
    [{ ...valida, rol: undefined }, 'El rol no es válido.'],
    [null, 'Falta el nombre.'],
  ])('rechaza %j', (datos, mensaje) => {
    expect(validarNuevaPersona(datos)).toEqual({ ok: false, mensaje })
  })
})

describe('restablecer y listar', () => {
  it('el admin da una contraseña temporal nueva', async () => {
    const p = puertos()
    const r = await restablecerContrasena('token-admin', 'u1', p)
    expect(r).toEqual({ estado: 200, cuerpo: { ok: true, contrasena: 'abcd-efgh-jkmn' } })
    expect(p.restablecer).toHaveBeenCalledWith('u1', 'abcd-efgh-jkmn')
  })

  it('una cuenta que no existe responde 404', async () => {
    const p = puertos({
      restablecer: async () => {
        throw new PersonaNoExiste()
      },
    })
    expect((await restablecerContrasena('token-admin', 'nadie', p)).estado).toBe(404)
  })

  it('lista las cuentas por nombre, en orden alfabético del español', async () => {
    const r = await listarPersonas('token-admin', puertos())
    expect(r.cuerpo.ok && r.cuerpo.personas.map((x) => x.nombre)).toEqual(['Ángel', 'Zoila'])
  })
})

describe('contraseña temporal', () => {
  it('tiene tres grupos de cuatro, sin caracteres que se confundan', () => {
    for (let i = 0; i < 50; i++) {
      // Sin i, l, o, I, L, O, 0 ni 1.
      const grupo = '[a-hjkmnp-zA-HJKMNP-Z2-9]{4}'
      expect(generarContrasenaTemporal()).toMatch(new RegExp(`^${grupo}-${grupo}-${grupo}$`))
    }
  })

  it('descarta los bytes que sesgarían el reparto', () => {
    // 255 está por encima del mayor múltiplo del alfabeto: se descarta; 0 → «a».
    let llamada = 0
    const azar = (n: number) => new Uint8Array(n).fill(llamada++ % 2 === 0 ? 255 : 0)
    expect(generarContrasenaTemporal(azar)).toBe('aaaa-aaaa-aaaa')
  })
})
