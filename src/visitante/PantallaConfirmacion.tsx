import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Boton } from '@/componentes/Boton'
import { SantiAnimado } from '@/componentes/Santi/SantiAnimado'
import type { PuntoConFicha } from '@/datos/puntos'
import { BarraVisitante } from '@/visitante/BarraVisitante'
import { rutaConZona } from '@/visitante/camara'
import { FotoReservada } from '@/visitante/FotoReservada'
import { numeroDeDetalle, rutaDePunto } from '@/visitante/mapa'
import { elegirPoseSenalar, type PoseSenalar } from '@/visitante/poseSenalar'
import { PuntoDeRecorrido } from '@/visitante/PuntoDeRecorrido'
import { recordarPuntoAbierto } from '@/visitante/sesionMapa'
import '@/visitante/pantalla.css'
import './PantallaPunto.css'

/**
 * Confirmación de un punto (/confirmacion?zona=…&punto=…): foto real con Santi al lado, para comprobar
 * que es el detalle que se quería tocar antes de abrir su ficha. Abrirla no completa el punto.
 */
export function PantallaConfirmacion() {
  return (
    <PuntoDeRecorrido>
      {({ zona, punto }) => <Confirmacion zona={zona} punto={punto} />}
    </PuntoDeRecorrido>
  )
}

/** La pose de señalar que se vio la última vez (en memoria): la siguiente confirmación elige otra. */
let ultimaPoseSenalar: PoseSenalar | null = null

function Confirmacion({ zona, punto }: { zona: string; punto: PuntoConFicha }) {
  // Una variación de «señalar» al azar por visita, sin repetir la anterior.
  const [poseSenalar] = useState(() => elegirPoseSenalar(ultimaPoseSenalar))
  useEffect(() => {
    ultimaPoseSenalar = poseSenalar
  }, [poseSenalar])
  const { t } = useTranslation()
  const navegar = useNavigate()
  const rutaMapa = rutaConZona('/mapa', zona)
  const identificador = t('punto.identificador', { numero: numeroDeDetalle(punto.orden) })
  const nombre = punto.ficha?.titulo ?? identificador

  useEffect(() => recordarPuntoAbierto(zona, punto), [zona, punto])

  return (
    <div className="pantalla confirmacion">
      <BarraVisitante
        volverA={rutaMapa}
        etiqueta={t('navegacion.mapa')}
        etiquetaAccesible={t('navegacion.volverAlMapa')}
      />
      <div className="confirmacion__cuerpo">
        {/* Título arriba, como en las demás pantallas. A la vista, la pregunta corta; el nombre del
            punto, para lectores de pantalla. */}
        <h1 className="pantalla__titulo texto-title-1">
          {t('punto.confirmacion.pregunta')}
          <span className="visualmente-oculto"> {t('punto.confirmacion.frase', { nombre })}</span>
        </h1>

        <div className="confirmacion__escena">
          <div className="confirmacion__santi">
            <SantiAnimado pose={poseSenalar} tamano="lg" animacion="senalar" />
          </div>
          <FotoReservada imagen={punto.foto} className="confirmacion__foto" />
        </div>
      </div>

      <div className="pantalla__acciones">
        <Boton anchoCompleto onClick={() => navegar(rutaDePunto(zona, punto.slug))}>
          {t('punto.confirmacion.verDetalle')}
        </Boton>
      </div>
    </div>
  )
}
