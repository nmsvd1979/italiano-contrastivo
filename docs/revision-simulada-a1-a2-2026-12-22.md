# Revisión simulada: ¿la app te deja en A2? (2026-12-22)

> Esta es la primera ronda, sobre la app antes de los cambios. El resultado sobre la app corregida está al final, en «Segunda ronda».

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

# Segunda ronda: la app corregida y ampliada

**Respuesta: puede dejarte en A2 si haces el plan completo (app, audios externos, IA y 30 minutos semanales con tu pareja). La app sola no basta para escuchar, escribir y hablar. Y toma más tiempo del anunciado: unas 72 semanas a 45 minutos diarios.**

Se repitieron las tres simulaciones y un cuarto revisor intentó desmentir lo encontrado. Todos son IA.

| Habilidad | Alumno | Docente |
|---|---|---|
| Leer | Sí | Sí |
| Gramática y vocabulario | Sí, con más repaso | Con el plan completo |
| Entender al oído, escribir, hablar | Con el plan completo | Con el plan completo |

El nativo aprobaría el italiano con correcciones: marcó 21 de 300 frases (7 %), ninguna grave. El docente halló 9 defectos en 80 ejercicios (11 %; antes 17 %).

## Lo grave, ya corregido

| Qué pasaba | Ahora |
|---|---|
| El examen A2 aceptaba textos en español o dos palabras repetidas | Compara el texto con las palabras de la app. Prueba: acepta en italiano todas las lecturas de 5 o más frases, salvo una lista de horarios, y rechaza sus traducciones |
| Cerrar la app durante el examen borraba las preguntas y las lecturas | Se guarda y se retoma donde quedó, incluido el borrador |
| Se aprobaba A2 evaluándose uno mismo, sin hablar | La parte oral espera a tu pareja; 5 criterios y ninguno en «No» |
| «Le» figuraba solo como «a ella» | También «a usted», en las tres fichas y en la corrección |
| La app mostraba «gli entrambi» | Sin artículo |
| El examen rechazaba traducciones correctas | Aceptadas las que confirmó el verificador |

## Lo medio, corregido

- El repaso llena sus 8 minutos y ofrece otra tanda. Con más de 40 tarjetas atrasadas entra la mitad de palabras nuevas.
- El segundo examen de A1 no repite frases del primero. Sí repite los 3 audios y las 3 lecturas: no hay otros.
- «Ho dovuto andare» vale junto a «sono dovuto andare»; farò, darò, starò están explicados; hay 9 frases nuevas de «igual que» y «el más… de».
- Los guiones separan la situación del imprevisto. Se corrigieron 13 guiones, 9 traducciones y varios diálogos.

## Lo que sigue abierto

1. **Ritmo.** El módulo dice 1 o 2 semanas y toma de 2 a 5. Dos cálculos independientes dan 72 y 76 semanas. Resuelto el 2026-12-23: por decisión del usuario, cada módulo muestra ahora de 2 a 5 semanas, 73 en total.
2. **Repaso en A2.** Repetida la simulación con el código nuevo, una tanda diaria deja unas 97 tarjetas atrasadas de media en A1 y 240 en A2. Con dos tandas: 70 y 167.
3. **15 minutos todos los días** casi no avanzan de lección: el plan corto es repaso y escucha. Al terminarlo, el botón sí ofrece la lección.
4. **Pruebas finales de los módulos 1 a 3:** 5 o 6 de 20 frases traen algo no enseñado. Se añadieron significados a la ayuda, pero no todas esas frases la muestran.
5. **Detalles leves** de estilo que propuso el nativo y no se aplicaron; 40 de las 500 palabras de A2 siguen sin frase de ejemplo.
6. **Dudas para una persona nativa:** en `docs/dudas-italiano.md`.

## Límites de esta ronda

No se escuchó audio ni se probó en un iPhone, con micrófono, con la IA real ni abriendo los enlaces. Las correcciones posteriores al informe se comprobaron con pruebas y capturas; los tres revisores no volvieron a leerlas. El verificador consultó fuentes, pero no repitió las pruebas en pantalla.
