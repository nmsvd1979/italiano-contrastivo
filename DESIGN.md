# Diseño: «La calle al atardecer»

Aprobado por el usuario el 2026-12-26 sobre maqueta (`docs/maquetas/2026-12-26-rediseno/fuente-2.html`). Las direcciones A y B se descartaron por infantiles. Las referencias están en `docs/referencias-diseno-2026-12-26.md`.

## Idea
El camino es una calle italiana. **Cada módulo es una casa, cada lección una ventana y cada otra etapa un arco de la planta baja.** Al terminar algo se enciende su luz. La luz nunca se apaga: no hay rachas que se pierdan, puntos ni vidas.

El dibujo es lo único llamativo de cada pantalla. Todo lo demás es texto tranquilo sobre fondo liso, separado por líneas finas y no por tarjetas.

## Color: cada uno significa una sola cosa
| Uso | Claro | Oscuro | Token |
|---|---|---|---|
| Fondo / texto | #f4f5f7 / #1c2331 | #151a26 / #e9ebf0 | `--bg` / `--ink` |
| Avance (luz) y resaltado del italiano | #eebb66 | #eebb66 | `--mark` |
| Acción: botón principal y enlaces | #263a5e | #eebb66 | `--accent` |
| Acierto | #2b7357 | #7dc4a5 | `--ok` |
| Error | #9c4e2a | #e5a27c | `--bad` |

En oscuro la luz es también el color del botón, porque el azul no se lee sobre la noche. Los muros usan tonos apagados propios de `Street.tsx`. Texto y fondo cumplen 4,5:1; lo comprueba `web/src/ui/kit/tokens.test.ts`.

## Letra
Elegida por el usuario el 2026-12-26 entre tres opciones sobre la app real.
- **Newsreader**: títulos y todo el italiano. **Schibsted Grotesk**: español e interfaz. No hay una tercera.
- Como los títulos en español comparten letra con el italiano, las frases italianas se reconocen por su fondo claro, su resaltado o su traducción debajo.
- La frase en español que hay que traducir va en Schibsted Grotesk, para que no parezca italiano.
- Título 31–32 px, italiano de lectura 21 px o más, cuerpo 17 px, texto auxiliar 16 px, etiquetas 14 px, mínimo 13 px.
- Pesos: 550 en títulos, 400–450 en texto y 650 solo para lo que toca ahora.

## Piezas (`web/src/ui/kit/`)
- `Street.tsx`: `StreetScene` (portada, módulo y, como banda, la Entrada), `StreetRow` (tres casas en «Todo el camino»), `WindowScene` (cierre de una lección) y `HouseIcon` (sello).
- **Una sola marca de avance:** la ventanita. Vacía = falta, a medias = la de ahora, encendida = hecha. Va siempre con texto para el lector de pantalla.
- Un solo botón principal por pantalla, fijo abajo. Dice a dónde lleva: «Seguir con Entrada».

## Nombres
Barra: Camino, Practicar y Progreso. «Todo el camino» muestra los módulos. Etapas: Entrada, Lecciones, Textos, Hablar y escribir, Soltura y Prueba final. Las direcciones internas (`#/ruta`, `#/modulo/…`) no cambiaron.

## Movimiento
Solo la ventana que se enciende al terminar una lección y el sello del módulo. Se quita si el teléfono pide menos movimiento.

## Evitar
Mascotas, confeti, colores brillantes, tarjetas dentro de tarjetas, etiquetas en mayúsculas, otra forma de marcar avance y todo tono de reproche.
