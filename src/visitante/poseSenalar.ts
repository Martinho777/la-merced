// Pose de Santi al señalar la foto en la confirmación: una al azar entre las variaciones, para que no
// se vea siempre igual. Aparte de la pantalla para poder probarla sin DOM.

import type { SantiPose } from '@/assets/santi'

/** Variaciones de «señalar»: todas apuntan hacia la derecha, donde está la foto. */
export const POSES_SENALAR = [
  'point',
  'point-2',
  'point-3',
  'point-4',
] as const satisfies readonly SantiPose[]

export type PoseSenalar = (typeof POSES_SENALAR)[number]

/**
 * Una pose al azar, distinta de `anterior` (la que se vio la última vez), para que no se repita dos
 * veces seguidas. `azar` devuelve un número en [0, 1), como Math.random.
 */
export function elegirPoseSenalar(
  anterior: PoseSenalar | null,
  azar: () => number = Math.random,
): PoseSenalar {
  const opciones = POSES_SENALAR.filter((pose) => pose !== anterior)
  const indice = Math.min(opciones.length - 1, Math.floor(azar() * opciones.length))
  return opciones[indice] ?? POSES_SENALAR[0]
}
