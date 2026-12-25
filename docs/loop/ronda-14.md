# Ronda 14 · todas las lecciones y luego un sorteo

## Antes de medir: barrido de las 143 lecciones
Las rondas 9 a 13 miraban ocho lecciones cada una y siempre salían fallos del mismo tipo. Esta vez se probaron todas, con cinco lectores (IA) que escribieron los errores típicos de un hispanohablante y otras traducciones válidas.

- **«Traduce»:** 500 respuestas. Ninguna que trae el error de la lección cuenta como acierto. Quedan 6 sin explicación, casi todas defendibles («Ti voglio ancora bene» por «te amo todavía»).
- **«Ahora tú»:** 619 textos. Los 126 «No digas» de las lecciones se reconocen. Quedan 21 sin comentario: son trozos sueltos o textos correctos.
- **Traducciones válidas que se rechazaban:** unas 240 agregadas a `content/alt_revisadas.json`. Las revisó una IA; no un nativo ni un segundo revisor.

### Qué cambió en la app
- **G. Un error en lo que evalúa la lección ya no suma.** «La problema» en la lección de los masculinos en «-a», «sto timido» en la del carácter o «voglio studio» en la de los verbos modales contaban como acierto, porque la palabra pedida estaba en la frase (`web/src/state/themeSlip.ts`). En el barrido de gramática, 348 respuestas de 6.822 pasaron de «cuenta» o «distinta» a «mal»; se miraron todas y todas traen un error verdadero.
- **I. La explicación dice la causa.** «Ci» por «chi», «voglio» por «quisiera», «non faccia» a un amigo, «ya no», «dentro de», «llevar tres años», «falta ne» y otras maneras de pensar en español (`spanishWays.ts`); la palabra española o inventada (`spanish.ts`, `madeUpVerb.ts`, `nearest.ts`).
- **I. «Ahora tú» y «Mi propio texto»** reconocen unos 125 patrones más (`ownPatterns.ts`).

### Alarmas falsas
Ninguna frase, lectura ni modelo de la app sale marcada. Con 150.000 frases reales de Tatoeba se marcan 24, casi todas erratas verdaderas de esas frases.

