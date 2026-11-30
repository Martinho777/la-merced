import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { Boton } from '@/componentes/Boton'
import { cambiarMiContrasena, LARGO_MINIMO_CONTRASENA } from '@/datos/usuarios'
import { CampoContrasena } from '@/gestor/componentes/Campo'

type Error = 'corta' | 'noCoinciden' | 'fallo'

/**
 * Primera entrada con la contraseña temporal que dio un admin: la persona elige la suya antes de usar
 * el gestor. Puede salir sin cambiarla; la próxima vez se le vuelve a pedir.
 */
export function PantallaCambiarClave({
  alTerminar,
  alSalir,
}: {
  alTerminar: () => void
  alSalir: () => void
}) {
  const { t } = useTranslation('gestor')
  const [nueva, setNueva] = useState('')
  const [repetida, setRepetida] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (nueva.length < LARGO_MINIMO_CONTRASENA) return setError('corta')
    if (nueva !== repetida) return setError('noCoinciden')
    setEnviando(true)
    setError(null)
    try {
      await cambiarMiContrasena(nueva)
      alTerminar()
    } catch {
      setError('fallo')
      setEnviando(false)
    }
  }

  const etiquetas = {
    etiquetaMostrar: t('entrar.mostrarContrasena'),
    etiquetaOcultar: t('entrar.ocultarContrasena'),
  }

  return (
    <section className="gestor gestor--estrecho">
      <div className="gestor__titulos">
        <h1 className="gestor__titulo texto-title-1">{t('cambiarClave.titulo')}</h1>
        <p className="gestor__texto texto-body">{t('cambiarClave.texto')}</p>
      </div>
      <form className="gestor__formulario" onSubmit={guardar} noValidate>
        <CampoContrasena
          etiqueta={t('cambiarClave.nueva')}
          ayuda={t('cambiarClave.ayuda', { minimo: LARGO_MINIMO_CONTRASENA })}
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          {...etiquetas}
        />
        <CampoContrasena
          etiqueta={t('cambiarClave.repetir')}
          autoComplete="new-password"
          value={repetida}
          onChange={(e) => setRepetida(e.target.value)}
          {...etiquetas}
        />
        {error && (
          <p className="gestor__error texto-body" role="alert">
            {t(`cambiarClave.errores.${error}`, { minimo: LARGO_MINIMO_CONTRASENA })}
          </p>
        )}
        <Boton type="submit" icono={KeyRound} cargando={enviando} anchoCompleto>
          {t('cambiarClave.boton')}
        </Boton>
        <Boton type="button" variante="fantasma" anchoCompleto onClick={alSalir}>
          {t('sesion.salir')}
        </Boton>
      </form>
    </section>
  )
}
