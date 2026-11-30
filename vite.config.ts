import { fileURLToPath, URL } from 'node:url'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/**
 * Solo en `npm run dev`: atiende /api/publicar y /api/usuarios con las mismas funciones que usa Vercel
 * (carpeta api/), para probarlas en local. Las variables salen de .env.local.
 */
function funcionesLocales(): Plugin {
  return {
    name: 'la-merced:funciones-locales',
    apply: 'serve',
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''))
      for (const funcion of ['publicar', 'usuarios']) {
        server.middlewares.use(`/api/${funcion}`, async (req, res) => {
          try {
            const modulo = (await server.ssrLoadModule(`/api/${funcion}.ts`)) as Record<
              string,
              ((r: Request) => Promise<Response>) | undefined
            >
            const metodo = req.method ?? 'GET'
            const atender = modulo[metodo]
            if (!atender) {
              res.statusCode = 405
              res.end()
              return
            }
            const cabeceras = new Headers()
            for (const [clave, valor] of Object.entries(req.headers)) {
              if (typeof valor === 'string') cabeceras.set(clave, valor)
            }
            let cuerpo: string | undefined
            if (metodo !== 'GET' && metodo !== 'HEAD') {
              const partes: Buffer[] = []
              for await (const parte of req) partes.push(parte as Buffer)
              cuerpo = Buffer.concat(partes).toString('utf8') || undefined
            }
            const respuesta = await atender(
              new Request(`http://localhost${req.url ?? ''}`, {
                method: metodo,
                headers: cabeceras,
                body: cuerpo,
              }),
            )
            res.statusCode = respuesta.status
            respuesta.headers.forEach((valor, clave) => res.setHeader(clave, valor))
            res.end(await respuesta.text())
          } catch (error) {
            res.statusCode = 500
            res.end(String(error))
          }
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // `npm run dev:https` (modo "https"): HTTPS local con certificado autofirmado, para probar la
  // cámara desde el teléfono. Solo desarrollo; `npm run dev` y el build no cambian.
  plugins: [react(), funcionesLocales(), ...(mode === 'https' ? [basicSsl()] : [])],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
}))
