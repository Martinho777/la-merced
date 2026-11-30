// Cuentas del gestor, en el servidor (función de Vercel `api/usuarios.ts`). Solo un admin puede ver las
// cuentas, crear una o darle una contraseña temporal nueva. La autorización se comprueba aquí, no en la
// pantalla: un editor o un revisor que llame directo a la API recibe 403.
//
// No hay correo de invitación (el correo de Supabase solo llega al equipo de Supabase): el admin crea la
// cuenta con una contraseña temporal, se la entrega a la persona y el gestor le pide cambiarla al
// entrar. No importa nada de Supabase: los "puertos" se simulan en las pruebas.

export type RolPersona = 'editor' | 'revisor' | 'admin'

export const ROLES_PERSONA: readonly RolPersona[] = ['editor', 'revisor', 'admin']

export type Persona = {
  id: string
  correo: string
  nombre: string | null
  rol: RolPersona | null
  /** La persona todavía tiene la contraseña temporal que le dio un admin. */
  debeCambiarClave: boolean
  /** Último inicio de sesión (ISO), o null si nunca entró. */
  ultimoAcceso: string | null
}

export type DatosNuevaPersona = { nombre: string; correo: string; rol: RolPersona }

export type CodigoErrorPersonas =
  | 'sinSesion'
  | 'sinPermiso'
  | 'sinConfigurar'
  | 'datosInvalidos'
  | 'yaExiste'
  | 'noExiste'
  | 'fallo'

export class CorreoYaRegistrado extends Error {
  constructor() {
    super('Ya hay una cuenta con ese correo.')
    this.name = 'CorreoYaRegistrado'
  }
}

export class PersonaNoExiste extends Error {
  constructor() {
    super('La cuenta no existe.')
    this.name = 'PersonaNoExiste'
  }
}

/** Lo que estas funciones necesitan del mundo exterior. Las pruebas lo simulan. */
export type PuertosPersonas = {
  /** Si el servidor tiene la clave de administración de Supabase. */
  configurado: boolean
  /** Rol del dueño del token, o undefined si el token no es una sesión válida. */
  rolDe(token: string): Promise<RolPersona | null | undefined>
  listar(): Promise<Persona[]>
  /** Crea la cuenta ya confirmada, con la contraseña dada y su rol. Lanza CorreoYaRegistrado. */
  crear(datos: DatosNuevaPersona & { contrasena: string }): Promise<{ id: string }>
  /** Cambia la contraseña y marca que debe cambiarla al entrar. Lanza PersonaNoExiste. */
  restablecer(id: string, contrasena: string): Promise<void>
  contrasenaTemporal(): string
}

export type RespuestaPersonas<T> = {
  estado: number
  cuerpo: ({ ok: true } & T) | { ok: false; codigo: CodigoErrorPersonas; mensaje: string }
}

const error = (
  estado: number,
  codigo: CodigoErrorPersonas,
  mensaje: string,
): RespuestaPersonas<never> => ({ estado, cuerpo: { ok: false, codigo, mensaje } })

// Sin letras ni números que se confundan al dictarlos o copiarlos a mano (0/O, 1/l/I).
const ALFABETO = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'

/**
 * Contraseña temporal de tres grupos de cuatro (p. ej. «k7Qm-x2Rt-9bWn»): fácil de dictar y con
 * suficiente azar (≈ 69 bits). `azar` devuelve bytes aleatorios; por defecto, crypto del entorno.
 */
export function generarContrasenaTemporal(
  azar: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n)),
): string {
  const grupos: string[] = []
  for (let g = 0; g < 3; g++) {
    let grupo = ''
    // Rechazo para no sesgar: solo se usan bytes por debajo del mayor múltiplo del alfabeto.
    const limite = 256 - (256 % ALFABETO.length)
    while (grupo.length < 4) {
      for (const byte of azar(8)) {
        if (byte < limite && grupo.length < 4) grupo += ALFABETO[byte % ALFABETO.length]
      }
    }
    grupos.push(grupo)
  }
  return grupos.join('-')
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Datos limpios de una persona nueva, o el motivo por el que no sirven. */
export function validarNuevaPersona(
  datos: unknown,
): { ok: true; datos: DatosNuevaPersona } | { ok: false; mensaje: string } {
  const d = (datos ?? {}) as Record<string, unknown>
  const nombre = typeof d.nombre === 'string' ? d.nombre.trim() : ''
  const correo = typeof d.correo === 'string' ? d.correo.trim().toLowerCase() : ''
  const rol = d.rol
  if (!nombre) return { ok: false, mensaje: 'Falta el nombre.' }
  if (nombre.length > 120) return { ok: false, mensaje: 'El nombre es demasiado largo.' }
  if (!CORREO.test(correo)) return { ok: false, mensaje: 'El correo no es válido.' }
  if (!ROLES_PERSONA.includes(rol as RolPersona))
    return { ok: false, mensaje: 'El rol no es válido.' }
  return { ok: true, datos: { nombre, correo, rol: rol as RolPersona } }
}

/** Comprueba sesión, rol admin y configuración. Null si todo está bien. */
async function autorizar(
  token: string | null,
  puertos: PuertosPersonas,
): Promise<RespuestaPersonas<never> | null> {
  if (!token) return error(401, 'sinSesion', 'Inicia sesión para administrar las cuentas.')
  const rol = await puertos.rolDe(token)
  if (rol === undefined) return error(401, 'sinSesion', 'La sesión no es válida o venció.')
  if (rol !== 'admin') {
    return error(403, 'sinPermiso', 'Solo un administrador puede administrar las cuentas.')
  }
  if (!puertos.configurado) {
    return error(
      503,
      'sinConfigurar',
      'Falta configurar el servidor (SUPABASE_SERVICE_ROLE_KEY en Vercel).',
    )
  }
  return null
}

const fallo = (e: unknown, que: string): RespuestaPersonas<never> =>
  error(500, 'fallo', `No se pudo ${que}: ${e instanceof Error ? e.message : String(e)}`)

export async function listarPersonas(
  token: string | null,
  puertos: PuertosPersonas,
): Promise<RespuestaPersonas<{ personas: Persona[] }>> {
  const rechazo = await autorizar(token, puertos)
  if (rechazo) return rechazo
  try {
    const personas = await puertos.listar()
    personas.sort((a, b) =>
      (a.nombre ?? a.correo).localeCompare(b.nombre ?? b.correo, 'es', { sensitivity: 'base' }),
    )
    return { estado: 200, cuerpo: { ok: true, personas } }
  } catch (e) {
    return fallo(e, 'leer las cuentas')
  }
}

export async function crearPersona(
  token: string | null,
  datos: unknown,
  puertos: PuertosPersonas,
): Promise<RespuestaPersonas<{ id: string; contrasena: string }>> {
  const rechazo = await autorizar(token, puertos)
  if (rechazo) return rechazo
  const validos = validarNuevaPersona(datos)
  if (!validos.ok) return error(400, 'datosInvalidos', validos.mensaje)
  const contrasena = puertos.contrasenaTemporal()
  try {
    const { id } = await puertos.crear({ ...validos.datos, contrasena })
    return { estado: 201, cuerpo: { ok: true, id, contrasena } }
  } catch (e) {
    if (e instanceof CorreoYaRegistrado) {
      return error(409, 'yaExiste', 'Ya hay una cuenta con ese correo.')
    }
    return fallo(e, 'crear la cuenta')
  }
}

export async function restablecerContrasena(
  token: string | null,
  id: unknown,
  puertos: PuertosPersonas,
): Promise<RespuestaPersonas<{ contrasena: string }>> {
  const rechazo = await autorizar(token, puertos)
  if (rechazo) return rechazo
  if (typeof id !== 'string' || !id) return error(400, 'datosInvalidos', 'Falta la cuenta.')
  const contrasena = puertos.contrasenaTemporal()
  try {
    await puertos.restablecer(id, contrasena)
    return { estado: 200, cuerpo: { ok: true, contrasena } }
  } catch (e) {
    if (e instanceof PersonaNoExiste) return error(404, 'noExiste', 'La cuenta no existe.')
    return fallo(e, 'cambiar la contraseña')
  }
}
