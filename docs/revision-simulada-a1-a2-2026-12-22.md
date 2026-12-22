# Revisión simulada: ¿la app te deja en A2? (2026-12-22)

**Respuesta: la app sola, todavía no. Con el plan de estudio completo y las correcciones de abajo, es alcanzable, pero no está garantizado.**

Cuatro revisores de IA, sin ver el trabajo de los otros: alguien que parte de cero, un docente y dos lectores nativos. Un quinto intentó desmentir los hallazgos graves y medios de los tres últimos. Ninguno es una persona real. La app no se modificó.

## Veredicto por habilidad

| Habilidad | App sola | Con el plan completo | Por qué |
|---|---|---|---|
| Leer | Sí, ajustado | Sí | 44 de 45 textos obligatorios de A2 llegan al 90 % de palabras vistas o parecidas al español. En los exámenes oficiales, 4–5 % de las palabras quedan sin apoyo |
| Gramática y vocabulario | A medias | Sí, si se corrigen las reglas | Se cumplen 18 de 25 requisitos centrales; A2 enseña 253 palabras nuevas |
| Escribir | A medias | Sí | Casi todo es traducir frases de unas 5 palabras; hay unos 10 textos propios en A2 |
| Entender al oído | No | Posible | Los 37 audios de comprensión son de voz sintética; la voz humana solo dice frases sueltas |
| Hablar | No | Posible | Los juegos de rol son guiones fijos y la nota se la pone el alumno |

El examen A2 de la app tampoco lo demuestra hoy: al repetirlo salen los mismos audios y lecturas, y el oral empieza con tareas ya hechas.

## Lo que dijo cada revisor

**Quien parte de cero.** Se orienta bien: un botón claro, explicación antes de cada paso y pistas. Se frustra en la prueba de la primera lección, porque pide palabras nunca mostradas. Copiar el español no sirve para aprobar las pruebas escritas (0 % de 926 frases).

**Docente.** El orden de los 22 módulos es razonable. Hay reglas mal explicadas y respuestas correctas rechazadas: 14 de 80 ejercicios de una muestra tenían algún defecto.

**Nativo.** Entendería casi todo, pero no lo aprobaría sin correcciones. En una muestra de 600 frases marcó 33 (5,5 %), ninguna grave. Las lecturas de libros son lo más débil: 31 de 44 con alguna observación.

## Qué hay que corregir

De 97 hallazgos graves o medios de docente y nativos: 40 confirmados, 43 mejorables, 13 descartados y 1 que necesita a un nativo real. Los del alumno no pasaron por ese filtro; se indica qué comprobó la sesión principal.

### Primero: enseña o corrige mal

| Qué | Dónde | Comprobación |
|---|---|---|
| La prueba pide palabras nunca mostradas ni ayudadas, más allá de lo que se puede fallar | 14 lecciones de A1 y 3 de A2; la primera es u37 («Sono pieno», «chi è questa signora») | u37 confirmado en los datos; el resto, medido por el alumno. Es un máximo |
| Reglas falsas o incompletas | Fichas u08, u11, u22, u30, u100, u128 (falsas o engañosas); u44 y u71 (falta gli = a ellos) | Verificador, con fuentes |
| Las órdenes no dicen a quién se habla, y la opción «falsa» es italiano válido | 74 ejercicios de voi, 34 de tu y 16 de órdenes negativas | Verificador |
| Rechaza respuestas correctas | «state» (femenino), «Fa' attenzione», «una macchina», otros órdenes de palabras | Verificador. Los huecos no tienen rescate |
| Pulsar siempre la primera opción aprueba | Prueba de u84: 8 de 10 | Visto en pantalla por el alumno |
| 20 palabras, incluso en español, dan por hecho un texto que pide 40–60 | `web/src/ui/WriteScreen.tsx:28` | Mínimo de 20 confirmado en el código |
| Sin micrófono se completa «Hablar» sin decir nada | Todos los módulos | Visto en pantalla por el alumno |
| «Igual que» y «el más… de» figuran como enseñados y no se explican | Requisitos g20 y g21 | Verificador |

### Después: confunde o suena mal

- Diálogos y lecturas con errores confirmados: rd_a2m05_a, rd_comesei, rd_medici, rd_bargello, rd_descriviamo, rd_tempolibero, rd_albergo, rd_spese, rd_david, rd_stemmi, rd_viaggio y palomar_vacanze. En libros abiertos se corrige con nota de adaptación, si la licencia lo permite; si no, se retira la frase.
- 28 frases usan el pasado antes de enseñarlo.
- «Hoy» dice «palabras que ya conoces» el primer día, y la Ruta muestra notas internas.
- Pruebas finales de m01, m04, m05 y a2m07: exigen «voi» sin indicar «ustedes».

## Descartado

«Parlare in cinese», «rapido!», «la piazza della Signoria» y otros son italiano válido. «Il cielo è azzurro» sí se acepta.

## Qué le falta al plan de construcción

1. **Examen A2 confiable:** audios y lecturas distintos en cada intento, dos textos propios con tiempo y un oral no visto antes, valorado por la pareja con una pauta simple.
2. **Más vocabulario de A2 antes de darlo por terminado:** de 253 a 450 palabras o más. Hoy está en la segunda etapa.
3. **Que no puedas llegar al examen sin haber escuchado ni conversado sin darte cuenta:** un aviso con los audios y sesiones pendientes, sin bloquear.

## Límites

- Una IA no puede olvidar el italiano ni reemplaza a un nativo, un docente o un alumno real.
- No se escuchó ningún audio. No se probaron el micrófono, la corrección con IA ni un iPhone.
- Cerca de una de cada diez de las 600 frases pudo haberse revisado antes: la auditoría anterior no guardó su lista completa.
- El vocabulario de los exámenes se midió con un cálculo automático aproximado. Este informe no contiene material de esos exámenes.
