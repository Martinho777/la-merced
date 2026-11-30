import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy, KeyRound, UserPlus } from 'lucide-react'
import { Boton } from '@/componentes/Boton'
import { Insignia } from '@/componentes/Insignia'
import type { Rol } from '@/datos/sesion'
import {
  cambiarRol,
  crearPersona,
  listarPersonas,
  restablecerContrasena,
  type FalloServidor,
  type Persona,
} from '@/datos/usuarios'
import { Campo, Selector } from '@/gestor/componentes/Campo'
import '@/gestor/componentes/Campo.css'
import { EncabezadoSeccion } from '@/gestor/IntroSanti'
import './personas.css'

const ROLES: readonly Rol[] = ['editor', 'revisor', 'admin']
const SIN_ACCESO = 'ninguno'
const FORMATO_FECHA = new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium' })

/** Contraseña temporal recién creada: solo se muestra una vez, en esta pantalla. */
type Entregar = { nombre: string; correo: string; contrasena: string }

/**
 * «Personas» (/gestor/personas, solo admin): crear cuentas del gestor con una contraseña temporal,
 * cambiar el rol de cada cuenta y darle una contraseña temporal nueva a quien olvidó la suya. El
 * servidor y las reglas de acceso vuelven a comprobar que quien lo hace es admin.
 */
export function PantallaPersonas({ rol, usuarioId }: { rol: Rol; usuarioId: string }) {
  const { t } = useTranslation('gestor')
  if (rol !== 'admin') {
    return (
      <section className="gestor__seccion">
        <div className="gestor__titulos">
          <h1 className="gestor__titulo texto-title-1">{t('personas.sinPermisoTitulo')}</h1>
          <p className="gestor__texto texto-body">{t('personas.sinPermisoTexto')}</p>
        </div>
      </section>
    )
  }
  return <Personas usuarioId={usuarioId} />
}

/** Mensaje para un fallo del servidor: la falta de configuración se explica aparte. */
function useMensajeFallo() {
  const { t } = useTranslation('gestor')
  return (fallo: FalloServidor) =>
    fallo.codigo === 'sinConfigurar' ? t('personas.sinConfigurar') : fallo.mensaje
}

function Personas({ usuarioId }: { usuarioId: string }) {
  const { t } = useTranslation('gestor')
  const mensajeDe = useMensajeFallo()
  const [personas, setPersonas] = useState<Persona[] | { error: string } | null>(null)
  const [entregar, setEntregar] = useState<Entregar | null>(null)

  const recargar = useCallback(() => {
    listarPersonas().then((r) => setPersonas(r.ok ? r.personas : { error: mensajeDe(r) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mensajeDe solo depende del idioma
  }, [])

  useEffect(recargar, [recargar])

  return (
    <section className="gestor__seccion">
      <EncabezadoSeccion
        seccion="personas"
        titulo={t('personas.titulo')}
        texto={t('personas.texto')}
      />

      {entregar && <ContrasenaParaEntregar datos={entregar} alCerrar={() => setEntregar(null)} />}

      <FormularioNuevaPersona
        alCrear={(datos) => {
          setEntregar(datos)
          recargar()
        }}
      />

      <section className="gestor__grupo" aria-labelledby="personas-lista">
        <h2 id="personas-lista" className="gestor__subtitulo texto-heading">
          {t('personas.lista')}
        </h2>
        {personas === null && (
          <p className="gestor__texto texto-body" role="status">
            {t('comun.cargando')}
          </p>
        )}
        {personas && !Array.isArray(personas) && (
          <div role="alert" className="gestor__estado">
            <p className="gestor__error texto-body">{personas.error}</p>
            <Boton variante="secundario" tamano="sm" onClick={recargar}>
              {t('comun.reintentar')}
            </Boton>
          </div>
        )}
        {Array.isArray(personas) && (
          <div className="tabla-personas">
            <div className="tabla-personas__fila tabla-personas__encabezado" aria-hidden="true">
              <span className="tabla-personas__persona texto-label">
                {t('personas.columnas.persona')}
              </span>
              <span className="tabla-personas__acceso texto-label">
                {t('personas.columnas.acceso')}
              </span>
              <span className="tabla-personas__rol texto-label">{t('personas.rol')}</span>
              <span className="tabla-personas__accion" />
            </div>
            <ul className="tabla-personas__lista">
              {personas.map((persona) => (
                <FilaPersona
                  key={persona.id}
                  persona={persona}
                  esYo={persona.id === usuarioId}
                  alEntregar={setEntregar}
                  alCambiar={recargar}
                />
              ))}
            </ul>
          </div>
        )}
      </section>
    </section>
  )
}

function FormularioNuevaPersona({ alCrear }: { alCrear: (datos: Entregar) => void }) {
  const { t } = useTranslation('gestor')
  const mensajeDe = useMensajeFallo()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [rol, setRol] = useState<Rol>('editor')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!nombre.trim() || !correo.trim()) {
      setError(t('personas.faltanDatos'))
      return
    }
    setEnviando(true)
    setError(null)
    const resultado = await crearPersona({ nombre, correo, rol })
    setEnviando(false)
    if (!resultado.ok) {
      setError(resultado.codigo === 'yaExiste' ? t('personas.yaExiste') : mensajeDe(resultado))
      return
    }
    alCrear({ nombre: nombre.trim(), correo: correo.trim(), contrasena: resultado.contrasena })
    setNombre('')
    setCorreo('')
    setRol('editor')
  }

  return (
    <section className="gestor__grupo" aria-labelledby="personas-nueva">
      <h2 id="personas-nueva" className="gestor__subtitulo texto-heading">
        {t('personas.nueva')}
      </h2>
      <form className="personas__formulario" onSubmit={crear} noValidate>
        <div className="personas__campos">
          <Campo
            etiqueta={t('personas.nombre')}
            autoComplete="off"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          <Campo
            etiqueta={t('personas.correo')}
            type="email"
            autoComplete="off"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
          <Selector
            etiqueta={t('personas.rol')}
            value={rol}
            onChange={(e) => setRol(e.target.value as Rol)}
            opciones={ROLES.map((r) => ({ valor: r, texto: t(`roles.${r}`) }))}
          />
        </div>
        <div className="personas__pie">
          <div className="personas__pie-texto">
            <p className="gestor__texto texto-small">
              <strong>{t(`roles.${rol}`)}:</strong> {t(`personas.ayudaRol.${rol}`)}
            </p>
            {error && (
              <p className="gestor__error texto-body" role="alert">
                {error}
              </p>
            )}
          </div>
          <Boton type="submit" icono={UserPlus} cargando={enviando}>
            {t('personas.crear')}
          </Boton>
        </div>
      </form>
    </section>
  )
}

function ContrasenaParaEntregar({ datos, alCerrar }: { datos: Entregar; alCerrar: () => void }) {
  const { t } = useTranslation('gestor')
  const [copiada, setCopiada] = useState(false)

  return (
    <aside className="personas__entregar" role="status" aria-labelledby="personas-entregar">
      <h2 id="personas-entregar" className="texto-heading">
        {t('personas.entregar.titulo', { nombre: datos.nombre })}
      </h2>
      <p className="texto-body">{t('personas.entregar.texto', { correo: datos.correo })}</p>
      <p className="personas__contrasena texto-title-2">{datos.contrasena}</p>
      <p className="texto-small">{t('personas.entregar.unaVez')}</p>
      <div className="personas__acciones">
        <Boton
          variante="secundario"
          tamano="sm"
          icono={Copy}
          onClick={() =>
            void navigator.clipboard
              ?.writeText(datos.contrasena)
              .then(() => setCopiada(true))
              .catch(() => {})
          }
        >
          {t(copiada ? 'personas.entregar.copiada' : 'personas.entregar.copiar')}
        </Boton>
        <Boton tamano="sm" onClick={alCerrar}>
          {t('personas.entregar.listo')}
        </Boton>
      </div>
    </aside>
  )
}

function FilaPersona({
  persona,
  esYo,
  alEntregar,
  alCambiar,
}: {
  persona: Persona
  esYo: boolean
  alEntregar: (datos: Entregar) => void
  alCambiar: () => void
}) {
  const { t } = useTranslation('gestor')
  const mensajeDe = useMensajeFallo()
  const [ocupada, setOcupada] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nombre = persona.nombre ?? persona.correo

  async function elegirRol(valor: string) {
    const nuevo = valor === SIN_ACCESO ? null : (valor as Rol)
    setOcupada(true)
    setError(null)
    try {
      await cambiarRol(persona.id, nuevo)
      alCambiar()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setOcupada(false)
    }
  }

  async function nuevaContrasena() {
    if (!window.confirm(t('personas.confirmarRestablecer', { nombre }))) return
    setOcupada(true)
    setError(null)
    const resultado = await restablecerContrasena(persona.id)
    setOcupada(false)
    if (!resultado.ok) {
      setError(mensajeDe(resultado))
      return
    }
    alEntregar({ nombre, correo: persona.correo, contrasena: resultado.contrasena })
    alCambiar()
  }

  return (
    <li className="tabla-personas__fila">
      <div className="tabla-personas__persona">
        <p className="tabla-personas__nombre texto-body-strong">
          {nombre}
          {esYo && <Insignia tono="marca">{t('personas.tu')}</Insignia>}
          {persona.debeCambiarClave && (
            <Insignia tono="advertencia">{t('personas.temporal')}</Insignia>
          )}
        </p>
        <p className="gestor__texto texto-small">{persona.correo}</p>
        {error && (
          <p className="gestor__error texto-small" role="alert">
            {error}
          </p>
        )}
      </div>
      <p className="tabla-personas__acceso gestor__texto texto-small">
        {persona.ultimoAcceso
          ? FORMATO_FECHA.format(new Date(persona.ultimoAcceso))
          : t('personas.nuncaEntro')}
      </p>
      <div className="tabla-personas__rol">
        {esYo ? (
          <p className="gestor__texto texto-body" title={t('personas.tuRol')}>
            {t(`roles.${persona.rol ?? 'admin'}`)}
          </p>
        ) : (
          <select
            className={
              persona.rol
                ? 'campo__control texto-body'
                : 'campo__control campo__control--sin-rol texto-body'
            }
            aria-label={t('personas.rolDe', { nombre })}
            value={persona.rol ?? SIN_ACCESO}
            disabled={ocupada}
            onChange={(e) => void elegirRol(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
            <option value={SIN_ACCESO}>{t('personas.sinAcceso')}</option>
          </select>
        )}
      </div>
      <div className="tabla-personas__accion">
        {/* Tu propia contraseña no se restablece aquí: la cambia otro admin o el panel de Supabase. */}
        {!esYo && (
          <Boton
            variante="fantasma"
            tamano="sm"
            icono={KeyRound}
            disabled={ocupada}
            onClick={() => void nuevaContrasena()}
          >
            {t('personas.restablecer')}
          </Boton>
        )}
      </div>
    </li>
  )
}
