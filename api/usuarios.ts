// Función de Vercel: /api/usuarios. La llama la sección «Personas» del gestor con la sesión del admin
// (Authorization: Bearer <token de Supabase>). La lógica y la autorización están en
// src/usuarios/personas.ts; aquí solo se conecta Supabase.
//
//   GET                                   lista las cuentas con su rol
//   POST { accion: 'crear', nombre, correo, rol }   crea la cuenta; responde la contraseña temporal
//   POST { accion: 'restablecer', id }              contraseña temporal nueva para esa cuenta
//
// Variables de entorno (solo del servidor, nunca VITE_*):
//   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY  las mismas de la app (públicas)
//   SUPABASE_SERVICE_ROLE_KEY                  clave de administración de Supabase. SECRETA: solo en
//                                              Vercel (Production) y en .env.local; nunca en el repo.
//
// La clave de administración solo se usa DESPUÉS de comprobar, con el token de quien llama, que es
// admin. Cambiar el rol de una cuenta no pasa por aquí: lo hace el gestor directo en `perfiles`, que
// ya protegen las reglas de acceso (solo admin).

import { createClient } from '@supabase/supabase-js'
import { tokenDe } from '../src/publicacion/publicar.js'
import {
  CorreoYaRegistrado,
  crearPersona,
  generarContrasenaTemporal,
  listarPersonas,
  PersonaNoExiste,
  restablecerContrasena,
  type Persona,
  type PuertosPersonas,
  type RespuestaPersonas,
  type RolPersona,
} from '../src/usuarios/personas.js'

const sinGuardar = { auth: { persistSession: false, autoRefreshToken: false } }

function puertos(): PuertosPersonas {
  const url = process.env.VITE_SUPABASE_URL
  const clave = process.env.VITE_SUPABASE_ANON_KEY
  const claveAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !clave) {
    throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el servidor.')
  }
  const admin = () => createClient(url, claveAdmin as string, sinGuardar)

  return {
    configurado: Boolean(claveAdmin),
    contrasenaTemporal: () => generarContrasenaTemporal(),

    async rolDe(token) {
      // Con la clave pública y el token de quien llama: las reglas de acceso ven su rol.
      const cliente = createClient(url, clave, {
        ...sinGuardar,
        global: { headers: { Authorization: `Bearer ${token}` } },
      })
      const { data, error } = await cliente.auth.getUser(token)
      if (error || !data.user) {
        // Solo el motivo, nunca el token.
        console.warn(`[usuarios] sesión rechazada: ${error?.message ?? 'sin usuario'}`)
        return undefined
      }
      const perfil = await cliente
        .from('perfiles')
        .select('rol')
        .eq('id', data.user.id)
        .maybeSingle()
      if (perfil.error) throw new Error(`No se pudo leer el rol: ${perfil.error.message}`)
      return (perfil.data?.rol as RolPersona | null | undefined) ?? null
    },

    async listar() {
      const cliente = admin()
      const [cuentas, perfiles] = await Promise.all([
        cliente.auth.admin.listUsers({ page: 1, perPage: 1000 }),
        cliente.from('perfiles').select('id, nombre, rol'),
      ])
      if (cuentas.error) throw new Error(cuentas.error.message)
      if (perfiles.error) throw new Error(perfiles.error.message)
      const porId = new Map(
        (perfiles.data as { id: string; nombre: string | null; rol: RolPersona | null }[]).map(
          (p) => [p.id, p],
        ),
      )
      return cuentas.data.users.map((u): Persona => ({
        id: u.id,
        correo: u.email ?? '',
        nombre: porId.get(u.id)?.nombre ?? null,
        rol: porId.get(u.id)?.rol ?? null,
        debeCambiarClave: u.user_metadata?.debe_cambiar_clave === true,
        ultimoAcceso: u.last_sign_in_at ?? null,
      }))
    },

    async crear({ nombre, correo, rol, contrasena }) {
      const cliente = admin()
      const { data, error } = await cliente.auth.admin.createUser({
        email: correo,
        password: contrasena,
        email_confirm: true,
        user_metadata: { nombre, debe_cambiar_clave: true },
      })
      if (error) {
        if (error.code === 'email_exists' || /already/i.test(error.message)) {
          throw new CorreoYaRegistrado()
        }
        throw new Error(error.message)
      }
      const id = data.user.id
      // El perfil lo crea el trigger al_crear_usuario (con el nombre); aquí se le asigna el rol.
      const perfil = await cliente.from('perfiles').update({ nombre, rol }).eq('id', id)
      if (perfil.error) {
        // Sin rol la cuenta no sirve: se deshace para no dejarla a medias.
        await cliente.auth.admin.deleteUser(id).catch(() => {})
        throw new Error(`No se pudo asignar el rol: ${perfil.error.message}`)
      }
      return { id }
    },

    async restablecer(id, contrasena) {
      const cliente = admin()
      const actual = await cliente.auth.admin.getUserById(id)
      if (actual.error || !actual.data.user) throw new PersonaNoExiste()
      const { error } = await cliente.auth.admin.updateUserById(id, {
        password: contrasena,
        user_metadata: { ...actual.data.user.user_metadata, debe_cambiar_clave: true },
      })
      if (error) throw new Error(error.message)
    },
  }
}

const responder = <T>({ estado, cuerpo }: RespuestaPersonas<T>) =>
  Response.json(cuerpo, { status: estado, headers: { 'cache-control': 'no-store' } })

const fallo = (e: unknown) =>
  Response.json(
    { ok: false, codigo: 'fallo', mensaje: e instanceof Error ? e.message : String(e) },
    { status: 500, headers: { 'cache-control': 'no-store' } },
  )

export async function GET(request: Request): Promise<Response> {
  try {
    return responder(await listarPersonas(tokenDe(request.headers.get('authorization')), puertos()))
  } catch (e) {
    return fallo(e)
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const token = tokenDe(request.headers.get('authorization'))
    const cuerpo = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (cuerpo?.accion === 'crear') return responder(await crearPersona(token, cuerpo, puertos()))
    if (cuerpo?.accion === 'restablecer') {
      return responder(await restablecerContrasena(token, cuerpo.id, puertos()))
    }
    return Response.json(
      { ok: false, codigo: 'datosInvalidos', mensaje: 'Acción desconocida.' },
      { status: 400, headers: { 'cache-control': 'no-store' } },
    )
  } catch (e) {
    return fallo(e)
  }
}
