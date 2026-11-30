# Guía digital patrimonial de La Merced

Aplicación web para visitar La Merced (Antigua Guatemala) con Santi, el quetzal guía.
Proyecto UVG × FUNPANCHOY.

- **App del visitante**: React + TypeScript + Vite, servida como sitio estático en Vercel.
- **Gestor de contenido** (`/gestor`): en el mismo proyecto, cargado aparte para que el visitante nunca lo descargue.
- **Datos, usuarios y archivos**: Supabase (PostgreSQL, Auth y Storage).

Los documentos formales del proyecto (entregas, cronograma, material de la URL) están en
[`documentos/`](documentos/README.md), con un índice de dónde está cada uno.

## Requisitos

- Node.js 24 (LTS). Con nvm: `nvm use` (lee `.nvmrc`).
- npm 11 o más reciente (viene con Node 24).
- Acceso al proyecto de Supabase `la-merced-dev` y al proyecto de Vercel (pídelo al responsable del bloque 1).

## Instalación

```bash
git clone <url-del-repo> la-merced
cd la-merced
npm install
cp .env.example .env.local   # y llena los valores
npm run dev
```

La app queda en http://localhost:5173. El gestor está en http://localhost:5173/gestor.

### Variables de entorno

| Variable                 | Qué es                                                                 |
| ------------------------ | ---------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`      | URL del proyecto (Supabase → Project Settings → API).                  |
| `VITE_SUPABASE_ANON_KEY` | Clave **pública** (`anon` o `publishable`). Es segura en el navegador. |

- Los valores se comparten por el canal privado del equipo, nunca en el repo ni en un chat público.
- La clave `service_role` / `secret` **nunca** va en el frontend, en `.env.example` ni en el repo.
- Si falta una variable, la app falla al arrancar con un mensaje que dice cuál.

### Probar la cámara en el teléfono

`getUserMedia` exige HTTPS fuera de `localhost`. Usa la vista previa de Vercel de tu PR, o en local
corre `npm run dev:https` (certificado autofirmado de `@vitejs/plugin-basic-ssl`, solo en desarrollo) y
abre en el teléfono la dirección `Network: https://…` que imprime Vite, con el teléfono en la misma red.
El navegador avisará que el certificado no es de confianza: acéptalo para esa dirección.

## Scripts

| Script                      | Qué hace                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`               | Servidor de desarrollo.                                                             |
| `npm run lint`              | ESLint + revisión de formato con Prettier.                                          |
| `npm run format`            | Formatea todo con Prettier.                                                         |
| `npm run typecheck`         | Revisa tipos con `tsc`.                                                             |
| `npm run test`              | Pruebas con Vitest.                                                                 |
| `npm run build`             | Compila a `dist/`.                                                                  |
| `npm run db:push`           | Aplica las migraciones pendientes al proyecto enlazado.                             |
| `npm run db:types`          | Regenera `src/lib/tipos-db.ts` desde el esquema.                                    |
| `npm run db:probar-rls`     | Prueba las reglas de acceso con los usuarios de prueba.                             |
| `npm run db:semilla-textos` | Genera `supabase/semilla-textos.sql` desde los JSON de `src/i18n/`.                 |
| `npm run importar`          | Importa una entrega de la URL al gestor ([formato](docs/ia/IMPORTACION-FICHAS.md)). |

La CI (GitHub Actions) corre `lint`, `typecheck`, `test` y `build` en cada PR y en cada push a `main`.

## Estructura

```
src/
├─ app/          router, providers, layout raíz
├─ visitante/    pantallas del visitante (bienvenida, cámara, mapa, ficha)
├─ gestor/       gestor de fichas; se carga solo en /gestor
├─ componentes/  componentes compartidos (bloque de diseño)
├─ assets/santi/ SVG por capas de Santi
├─ datos/        todas las consultas a Supabase pasan por aquí
├─ lib/          cliente de Supabase, helper de Storage y tipos generados
└─ i18n/         archivos de traducción (es, cak, en)
supabase/
├─ migrations/              una migración por cambio de esquema
├─ seed.sql                 zonas, punto de prueba y contorno provisional
├─ semilla-textos.sql       textos de la interfaz (generado por scripts/semilla-textos.mjs)
├─ probar-rls.mjs           prueba de las reglas de acceso con los usuarios de prueba
└─ contorno-provisional.svg se sube a Storage al poner en marcha el proyecto
```

## Convenciones

- **Ramas**: `main` siempre publicable. Cada tarea va en `feat/<tema>` o `fix/<tema>` y entra por PR
  con al menos una aprobación y la CI en verde. Nadie empuja directo a `main`.
- **Commits** en español con prefijo `feat:`, `fix:`, `chore:` o `docs:`. Ejemplo: `feat: tabla de fichas por idioma`.
- **Nombres**: tablas y columnas en español y `snake_case`; código TypeScript en español y `camelCase`;
  componentes en `PascalCase`.
- **Acceso a datos**: ningún componente llama a Supabase directo; todo pasa por funciones de `src/datos/`
  (ESLint lo impide fuera de `src/datos/` y `src/lib/`). Así, cuando las fichas aprobadas se exporten a
  archivos estáticos, solo cambia esa carpeta.
- **Alias**: `@/` apunta a `src/`.

## Base de datos

### Esquema

| Tabla             | Para qué                                                                   |
| ----------------- | -------------------------------------------------------------------------- |
| `zonas`           | Fachada principal, fachada secundaria e interior.                          |
| `puntos`          | Puntos de cada zona; `pos_x`/`pos_y` van de 0 a 1 sobre la ilustración.    |
| `fichas`          | Una por punto y por idioma; estado `borrador` → `revision` → `aprobado`.   |
| `medios`          | Fotos, audios, ilustraciones y modelos 3D guardados en el bucket `medios`. |
| `fuentes`         | Referencias reutilizables entre puntos.                                    |
| `punto_fuentes`   | Relación punto–fuente con su nivel de confianza.                           |
| `perfiles`        | Un usuario del gestor y su rol (`editor`, `revisor`, `admin`).             |
| `textos_interfaz` | Textos de las pantallas por clave de i18next e idioma (ver abajo).         |

### Reglas de acceso (RLS)

RLS está activo en todas las tablas. `rol_actual()` lee el rol del usuario desde `perfiles`.

| Quién              | Puede                                                                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Visitante (`anon`) | Leer zonas, puntos, medios, fuentes y punto_fuentes; fichas solo `aprobado`. No escribe.                                                 |
| `editor`           | Lo anterior, leer fichas en cualquier estado y crear/editar puntos, fichas, medios y fuentes. Pasa fichas a `revision`, no a `aprobado`. |
| `revisor`          | Lo mismo que el editor, y aprueba fichas o las devuelve a `borrador`.                                                                    |
| `admin`            | Todo, incluido asignar roles en `perfiles` y editar `textos_interfaz` (que cualquiera puede leer).                                       |

Si un editor guarda cambios en una ficha aprobada, debe pasarla a `borrador` o `revision`: todo cambio
a contenido publicado vuelve a pasar por un revisor.

### Cambiar el esquema

1. Crea una migración nueva (nunca edites una ya aplicada):
   ```bash
   npx supabase migration new <descripcion_corta>
   ```
2. Escribe el SQL en el archivo creado en `supabase/migrations/`.
3. Aplícala y regenera los tipos:
   ```bash
   npm run db:push
   npm run db:types
   ```
4. Abre un PR con la migración y los tipos. Lo revisa el responsable del bloque 1, que anota en el PR
   que la aplicó. (En este sprint las migraciones no se aplican desde la CI.)

### Textos de la interfaz desde la base

La tabla `textos_interfaz` guarda los textos de las pantallas del visitante (una fila por clave de
i18next e idioma, p. ej. `bienvenida.titulo` en `es`). Al abrir, la app muestra los textos de los JSON
de `src/i18n/` y los reemplaza por los de la base en cuanto llegan (`src/i18n/textosBase.ts`). Guarda una
copia en el teléfono para la próxima visita. Si la base no responde, sigue con los JSON (o con la copia).

- Un texto de la base solo se usa si su clave existe en `es.json` y tiene los mismos marcadores (`{{count}}`,
  `{{zona}}`…) que en español; si no, se ignora y se muestra el del JSON.
- Para llenarla: `npm run db:semilla-textos` genera `supabase/semilla-textos.sql` desde los tres JSON
  (el kaqchikel solo con lo que ya está en `cak.json`). Se aplica con `npx supabase db push --include-seed`
  o pegándolo en el SQL Editor. No pisa los textos que ya existan.
- **Una vez cargado un texto en la base, la base manda:** cambiar ese texto en `es.json` ya no cambia la app.
  Se cambia desde el gestor, en «Textos de las pantallas» (`/gestor/textos`, solo admin), viendo la pantalla. Las claves nuevas que se agreguen a los JSON se ven de
  inmediato; para que el admin pueda editarlas, se vuelve a generar y aplicar la semilla.

## Puesta en marcha del proyecto de Supabase (una sola vez)

1. Enlaza el repo con el proyecto (pide la contraseña de la base al responsable):
   ```bash
   npx supabase login
   npx supabase link --project-ref <id-del-proyecto>
   ```
2. Aplica migraciones y semilla:
   ```bash
   npx supabase db push --include-seed
   npm run db:types
   ```
3. Sube el contorno provisional al bucket:
   ```bash
   npx supabase storage cp --experimental \
     supabase/contorno-provisional.svg \
     ss:///medios/ilustraciones/fachada-principal-contorno-provisional.svg
   ```
4. En el panel de Supabase → Authentication → Sign In / Providers, **desactiva "Allow new users to sign up"**.
   Los usuarios del gestor se invitan desde Authentication → Users → Invite.
5. En Authentication → URL Configuration, pon como **Site URL** la URL de producción de Vercel y agrega
   `http://localhost:5173/**` en **Redirect URLs**, para que los enlaces de los correos vuelvan a la app.
6. Al primer admin se le asigna el rol desde el SQL Editor:
   ```sql
   update public.perfiles set rol = 'admin' where id = (select id from auth.users where email = '<correo>');
   ```
   Después, el admin asigna los demás roles (cada usuario invitado empieza sin rol, es decir, sin permisos).

El plan gratuito pausa el proyecto tras una semana sin actividad: si pasa, se reactiva desde el panel.

## Gestor de fichas

Panel para que el equipo cargue y apruebe el contenido sin tocar código. Se abre desde el círculo amarillo
"Acceso del equipo" de la bienvenida, o en `/gestor`. Se descarga aparte: el visitante nunca lo carga.

- **Entrar:** correo y contraseña de una cuenta invitada (ver "Usuarios de prueba"). Una cuenta sin rol entra,
  pero no puede trabajar hasta que un admin le asigne uno.
- **Puntos:** lista por zona con el estado de la ficha en cada idioma. El gestor no crea puntos: los carga el
  equipo cuando llega la información de la URL.
- **Ubicación, clasificación y orden** (`/gestor/ubicaciones`, editor, revisor y admin): sobre la ilustración de
  cada zona se arrastra cada punto a su lugar (o se toca la ilustración para ubicar uno sin ubicar), se marca
  como esencial u opcional y se cambia su orden con «Subir» y «Bajar». Todo vive en un borrador hasta
  «Guardar cambios». Posiciones y clasificación se guardan punto por punto (`src/datos/ubicaciones.ts`); el orden,
  una zona a la vez con la función `reordenar_puntos` (`src/datos/reordenar.ts`), que es atómica dentro de la zona
  y conserva los valores de `orden` que ya tenía (no renumera). Entre unas y otras no hay atomicidad: la pantalla
  dice qué se guardó y qué sigue pendiente. La lógica está en `src/gestor/ubicacion.ts`, `orden.ts` y `guardado.ts`.
  La función es una migración (`20261123000001_reordenar_puntos.sql`); su aplicación y reversión están en
  [`docs/ia/MIGRACION-S4B3-4-REORDENAR-PUNTOS.md`](docs/ia/MIGRACION-S4B3-4-REORDENAR-PUNTOS.md). Ya está aplicada
  en `la-merced-dev` (desde el SQL Editor: un futuro `db:push` la repetiría sin efecto, porque es idempotente).
  Hasta regenerar `src/lib/tipos-db.ts` con `npm run db:types`, la llamada usa un envoltorio sin tipos.
- **Ficha por idioma:** nombre, qué ves, historia y dato de Santi, en español, inglés y kaqchikel; cada
  pestaña dice el estado de ese idioma («Sin ficha», «En revisión»…). El kaqchikel no se aprueba sin la
  revisión de una persona competente (el reporte de faltantes lo recuerda).
- **Narración y transcripción:** un audio por ficha e idioma (MP3 o M4A, hasta 50 MB) con barra de avance,
  reproductor, reemplazo y retiro; la transcripción (texto exacto del audio) se edita al lado. El servidor
  vuelve a revisar tamaño, formato, carpeta y permisos (bucket y reglas de Storage); con la migración
  `20261125000001` la base también exige que el audio sea del mismo punto e idioma. Quitar o cambiar un
  audio no borra un archivo que otra ficha siga usando.
- **Faltantes** (`/gestor/faltantes`, todos los roles): qué le falta a cada ficha por idioma (textos,
  traducciones, narraciones, transcripciones, fotos, créditos, fuentes), descargable en CSV y Markdown.
- **Publicar** (`/gestor/publicar`, solo admin; el servidor lo vuelve a comprobar): genera el JSON de lo
  aprobado, lo despliega en Vercel y solo dice «Publicada» cuando el sitio sirve ese JSON exacto. Detalle y
  configuración pendiente en [`docs/ia/MIGRACION-S4-AUDIOS-PUBLICACION.md`](docs/ia/MIGRACION-S4-AUDIOS-PUBLICACION.md).
- **Estados:** el editor envía un borrador a revisión; el revisor (o admin) lo aprueba o lo devuelve a
  borrador. Editar una ficha aprobada la regresa a revisión. La base registra quién aprobó y cuándo.
- **Fotos:** foto del detalle (pantalla de confirmación, una por punto) y fotos históricas, con texto
  alternativo, crédito, fecha y permiso. El navegador las reduce a 2000 px y las convierte a WebP antes de
  subirlas a `medios/fotos/`; guarden los originales en máxima resolución aparte. HEIC y TIFF se pasan
  antes a JPEG.
- **Fuentes:** cita, tipo y enlace, con nivel de confianza (documentado, probable o especulativo) y una nota
  por punto. Una fuente se comparte entre puntos.

Los textos del gestor están en `src/gestor/i18n/es.json` (solo español por ahora). Su acceso a datos está en
`src/datos/sesion.ts`, `gestor.ts`, `fotos.ts` y `fuentes.ts`.

## Usuarios de prueba y prueba de RLS

En `la-merced-dev` hay un usuario de prueba por rol, creados con **Add user → Create new user** y
**Auto Confirm User** marcado:

| Rol       | Correo                             |
| --------- | ---------------------------------- |
| `editor`  | `martinguille17+editor@gmail.com`  |
| `revisor` | `martinguille17+revisor@gmail.com` |
| `admin`   | `martinguille17+admin@gmail.com`   |

Las contraseñas las tiene el responsable del bloque 1 y se comparten por el canal privado del equipo.
Son cuentas solo para desarrollo: el equipo de investigación recibe cuentas propias por invitación.

Para comprobar que las reglas de acceso siguen funcionando (por ejemplo, después de una migración):

```bash
npm run db:probar-rls
```

Pide la contraseña de cada usuario sin mostrarla y comprueba, entre otras cosas, que el visitante no ve
fichas en borrador, que el editor no puede aprobar y que el revisor sí. Al terminar borra todo lo que
creó. Si usas otros usuarios, pasa sus correos con `CORREO_EDITOR`, `CORREO_REVISOR` y `CORREO_ADMIN`.
Necesita Node 22 o más reciente.

## Despliegue

- **Vercel** está conectado al repo: `main` va a producción y cada PR genera una vista previa con HTTPS.
- `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` están cargadas en Production y Preview.
- `vercel.json` reescribe todas las rutas (salvo `/api/*`) a `/index.html`, para que recargar `/gestor` no dé 404.
- **Publicar y respaldo:** la función `api/publicar.ts` (solo admin) dispara el deploy hook de producción
  (`VERCEL_DEPLOY_HOOK_URL`, variable solo del servidor, **pendiente de configurar**). El build corre
  `scripts/incluir-instantanea.mjs`, que copia la publicación a `dist/respaldo/publicacion.json`. Si la base
  falla o tarda más de 6 s, la app del visitante lee ese archivo (`src/datos/respaldo.ts`).
- **Cuentas del gestor («Personas», solo admin):** la función `api/usuarios.ts` crea cuentas con una
  contraseña temporal y da contraseñas temporales nuevas. Necesita `SUPABASE_SERVICE_ROLE_KEY` (Supabase →
  Project Settings → API Keys), **secreta y solo del servidor**: se carga en Vercel (Production) sin
  prefijo `VITE_`, nunca en el repo ni en Preview. Para probar en local, en `.env.local`. Sin ella, la
  sección lo explica y no crea nada. Cambiar el rol no la usa: va directo a `perfiles` (RLS, solo admin).
