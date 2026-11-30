// Cuentas del gestor (sección «Personas», solo admin). Ver, crear y dar una contraseña temporal nueva
// pasan por el servidor (api/usuarios.ts), porque necesitan la clave de administración de Supabase.
// Cambiar el rol va directo a `perfiles` (las reglas de acceso solo dejan al admin). Cambiar la propia
// contraseña la hace cada persona con su sesión.

import { supabase } from '@/lib/supabase'
import type { Rol } from '@/datos/sesion'
import type { Persona } from '@/usuarios/personas'

export type { Persona } from '@/usuarios/personas'

export type FalloServidor = { ok: false; estado: number; codigo: string; mensaje: string }

async function llamarApi<T>(
  llamar: typeof fetch,
  init: { method: 'GET' | 'POST'; cuerpo?: unknown },
): Promise<({ ok: true } & T) | FalloServidor> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  let respuesta: Response
  try {
    respuesta = await llamar('/api/usuarios', {
      method: init.method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.cuerpo ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.cuerpo ? JSON.stringify(init.cuerpo) : undefined,
    })
  } catch {
    return { ok: false, estado: 0, codigo: 'red', mensaje: 'No se pudo contactar al servidor.' }
  }
  const cuerpo = (await respuesta.json().catch(() => null)) as
    ({ ok: true } & T) | { ok: false; codigo: string; mensaje: string } | null
  if (cuerpo?.ok) return cuerpo
  return {
    ok: false,
    estado: respuesta.status,
    codigo: cuerpo ? cuerpo.codigo : 'fallo',
    mensaje: cuerpo ? cuerpo.mensaje : `El servidor respondió HTTP ${respuesta.status}.`,
  }
}

export const listarPersonas = (llamar: typeof fetch = fetch) =>
  llamarApi<{ personas: Persona[] }>(llamar, { method: 'GET' })

/** Crea la cuenta. Si sale bien, devuelve la contraseña temporal (solo se muestra esta vez). */
export const crearPersona = (
  datos: { nombre: string; correo: string; rol: Rol },
  llamar: typeof fetch = fetch,
) =>
  llamarApi<{ id: string; contrasena: string }>(llamar, {
    method: 'POST',
    cuerpo: { accion: 'crear', ...datos },
  })

/** Contraseña temporal nueva para una cuenta (p. ej. si la persona olvidó la suya). */
export const restablecerContrasena = (id: string, llamar: typeof fetch = fetch) =>
  llamarApi<{ contrasena: string }>(llamar, {
    method: 'POST',
    cuerpo: { accion: 'restablecer', id },
  })

/** Asigna un rol, o lo quita (null = sin acceso al gestor). */
export async function cambiarRol(id: string, rol: Rol | null): Promise<void> {
  const { data, error } = await supabase.from('perfiles').update({ rol }).eq('id', id).select('id')
  if (error) throw new Error(`No se pudo cambiar el rol: ${error.message}`)
  if (!data?.length)
    throw new Error('No se pudo cambiar el rol: la cuenta no existe o no tienes permiso.')
}

export const LARGO_MINIMO_CONTRASENA = 8

/** La persona con sesión cambia su propia contraseña y deja de ser temporal. */
export async function cambiarMiContrasena(nueva: string): Promise<void> {
  if (nueva.length < LARGO_MINIMO_CONTRASENA) {
    throw new Error(`La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`)
  }
  const { error } = await supabase.auth.updateUser({
    password: nueva,
    data: { debe_cambiar_clave: false },
  })
  if (error) throw new Error(`No se pudo cambiar la contraseña: ${error.message}`)
}
