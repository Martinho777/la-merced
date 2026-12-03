# Santi: material de trabajo

La app **no** lee esta carpeta. Las imágenes que usa están en `santi-originales/` (PNG 2048 × 2048,
fondo transparente, alineadas entre sí); `npm run santi` las convierte en los WebP de
`src/assets/santi/`. Para cambiar una pose, se reemplaza su PNG en `santi-originales/` y se regenera.

| Carpeta                    | Qué hay                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `generados/`               | Salidas originales de la IA, sin alinear, con el nombre de la pose en la que se convirtieron (aún con patas de 3 dedos) |
| `generados/patas-4-dedos/` | Correcciones de patas (ChatGPT, 1254 px). En la app solo se usaron sus patas, sobre el cuerpo original                  |
| `generados/fly-joy-habla/` | Cuadros de habla de fly-joy. En la app solo se usó su pico; `open` es igual a `fly-joy`                                 |
| `descartados/`             | Versiones que no se usan y duplicados                                                                                   |
| `historial/`               | Prompts usados para generar las poses, hoja de contactos y la paleta del Santi quetzal anterior                         |
