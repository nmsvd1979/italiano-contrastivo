# Diagnóstico de profesor: curso A1 y A2 de la app

Fecha: 2026-12-16. Vista: profesor de italiano para hispanohablantes, con didáctica de L2 y contraste español-italiano.
Alcance: `schemas/data/course.json` (12 módulos A1 y 10 A2; 107 unidades A1/A2), `web/public/content/` (cápsulas, ítems, lecturas, habla), `schemas/data/syllabus-a1.json` y `syllabus-a2.json`, y `biblioteca/01-marco-y-examenes/modelos-de-examen/` (CILS y PLIDA) como vara.
Solo lectura: no se modificó nada del repositorio. Esta nota es el único archivo nuevo.

## Cómo leer esta nota

- **[comprobado]**: lo leí en el texto exacto o lo medí con un script (el método va dicho).
- **[opinión]**: juicio de profesor, no medido.
- Cada corrección de italiano lleva su nivel de seguridad: **seguro**, **probable** o **duda**. No soy hablante nativo. Ninguna corrección sustituye a una revisión nativa.
- Ids: `u##` unidad, `m##` módulo A1, `a2m##` módulo A2, `cap_…` cápsula, `rd_…`/`ls_…`/`doc_…` lectura.

Método: leí las 107 fichas A1/A2 y las 104 explicaciones de cápsulas. Para cada unidad revisé dos ítems por código de error (muestra con semilla fija, de 16.517 ítems A1/A2). Leí las 150 lecturas y sus 705 preguntas con scripts para contar. Cotejé con los dos sílabos y con modelos de examen CILS A1/A2 y PLIDA A2.

---

## 0. Diagnóstico en claro

1. **El orden general es razonable.** Sonidos, género y plural van antes de los verbos complejos; el pasado llega tarde (m11, unidad 58 de 71). Pero hay **tres inversiones de prerrequisito** [comprobado]: `stare + gerundio` (u72, m05) se enseña antes que el presente de `stare` (u16, m06); `imperfetto` se usa en u76 (a2m01) y se enseña en u79 (a2m02); el imperativo de «Lei» se usa en u57 (m07) y en u29 (m10) y se enseña en u101 (a2m08).
2. **Las explicaciones son mayormente correctas y en buen español.** Encontré un conflicto claro entre niveles (u12 frente a u106, sobre `credo/penso che è`), varias afirmaciones demasiado amplias (u88, u90, u98, u64, cápsula `cap_err_sc_palatal`) y **lenguaje interno que ve el alumno** [comprobado]: «Qué practicas aquí» aparece en 33 fichas, «Situación del módulo» en 33, «Válido y no es error» en 23, y hay referencias como «cierra g13 de A1».
3. **La alineación ejercicio-explicación falla en un grupo de unidades.** En los sonidos (u18, u20, u63) los ítems de reordenar y de completar prueban vocabulario o gramática, no el sonido ni la grafía del título. En vocabulario hay ítems de otra cosa (u34 «barca», u23 «La cucina è un'industria»).
4. **Las preguntas de lectura tienen fallos de diseño** [comprobado con script]: 67 de 705 preguntas (9,5 %, en 39 textos) preguntan por personas que no aparecen en el texto italiano («¿Qué hace Sara los jueves?» en `rd_stasera`, donde no hay ninguna Sara). La respuesta correcta es la **más larga en el 53 %** de los casos y su **posición está sesgada** (índice 0: 46 %, índice 1: 41 %, índice 2: 13 %). Para 120 preguntas falta el campo `evidence`.
5. **Cobertura contrastiva.** Bien cubiertos: auxiliar y concordancia, `il/lo/gli`, preposiciones articuladas, posesivo con artículo, `piacere`, `stare + gerundio`, `c'è/ci sono`, `molto`, `qualche`. Ausentes: **partitivo** (`del/della/dei`), **neanche/nemmeno**, combinados (`glielo`), `congiuntivo` tras `credo/penso che` (solo un B1 huérfano). Flojos: `ci` de lugar y `ne` (solo reconocer), `a` personal (una unidad, sin repaso), `discorso indiretto` (ninguno).
6. **Destrezas.** Hablar y escribir se **autoevalúan**; la app no oye ni corrige la voz (`TalkRun.tsx`, `SpeakingScreen.tsx`, `ModuleStepScreen.tsx`) [comprobado en el código]. La Salida es comunicativa solo en parte. Frente a CILS A1/A2 y PLIDA A2 le faltan la interacción con un interlocutor real, la negociación («decidid juntos») y responder a un mensaje.
7. **Lo que más cambiaría:** arreglar las preguntas de lectura, corregir la alineación de ítems, quitar lenguaje interno de las fichas, poner producción real en `ci/ne` y en la Salida, y pedir revisión nativa antes de llamar «validado» a nada. Detalle en la sección 8.

---

## 1. Secuencia

### 1.1 Orden general

**[opinión, con datos]** La progresión A1 va de lo cercano a lo abstracto: saludos y `essere/avere` (m01), datos y regulares (m02), objetos y artículos (m03), familia y posesivos (m04), rutina y tiempo (m05), planes y modales (m06), casa y preposiciones (m07), comida (m08), compras (m09), salud y clima (m10), pasado y órdenes (m11), teléfono y trámites (m12). Es una buena lógica temática. Mis reparos son de orden interno, no del orden global.

Lo que es discutible **[opinión]**:
- El **pasado** (`passato prossimo`, u58 y u08) llega en m11, la penúltima unidad de A1. El examen CILS A1 pide «contar algo que hiciste» (`f13` del sílabo A1, marcado «covered» sin ninguna unidad asociada) [comprobado]. Un alumno que quiere decir «he comido» tiene que esperar hasta casi el final. Propongo una versión mínima (`ho + participio`, con `avere`) en m06 o m07.
- El **género** y el **plural** se enseñan en m02 (u54, u66) antes del artículo (m03, u07). Es correcto: primero el género, luego su forma con el artículo.
- Los **sonidos** están repartidos en cinco unidades (u18, u19, u20, u63, u64), una por módulo. Esa dispersión puede ser buena (trabajo espaciado), pero hoy los ítems de tres de ellas no practican el sonido (sección 3).

### 1.2 Puntos enseñados demasiado pronto o tarde

| Punto | Dónde está | Problema | Seguridad |
|---|---|---|---|
| `stare + gerundio` | u72 (m05) | Usa el presente de `stare` (sto, stai, sta), que se enseña en **u16 (m06)**. [comprobado: la ficha de u72 lo usa; u16 lo presenta después] | seguro |
| Imperativo de «Lei» | u57 (m07): «giri a destra / vada dritto (con Lei)»; u29 (m10): ítem «Per favore, legga quel libro» | Se usa antes de enseñarse. El imperativo solo se enseña de «tú» en u62 (m11) y de «Lei» en u101 (a2m08). [comprobado] | seguro |
| Imperfetto en el pasado compuesto | u76 (a2m01): «Modales en passato prossimo e imperfetto (…; dovevo, potevo, volevo)»; u75 usa «andavo, davo, stavo» | El imperfetto se enseña en **u79 (a2m02)**. [comprobado] | seguro |
| Passato prossimo | u58, u08 (m11) | Llega tarde para la necesidad comunicativa (ver arriba). | opinión |
| Piacere | u44 (m08) | En A1 llega en la penúltima tercera parte. No es un error, pero `mi piace` es una función temprana de CILS A1 (`f06`, «gustos»). | opinión |
| Ser/estar | u108 (m04) | Bien situado; pero `stai`/`Come stai?` aparece como fórmula en m01 antes de que se explique. Aceptable como fórmula. | probable (fórmula) |
| `a` personal (`vedo Marco`) | u10 (a2m04) | Está bien ubicado en A2, pero es una sola unidad y no se repasa. | opinión |

Además, **dos unidades de A1 usan textos de nivel A2** [comprobado con `readings.json`]: u08 (passato) usa `rd_giornatabrutta` (A2); u44 usa `rd_ristorante2` (A2); u42 usa `rd_gonna` (A2); u29 usa `rd_lavoro` (A2). En A2, los módulos a2m04 y a2m05 abren con textos de nivel A1 (`rd_ristorante`, `rd_negozio`). Puede ser intención (repaso), pero no está dicho.

### 1.3 Requisitos que una unidad da por sabidos y nadie enseñó antes

[comprobado] Tres casos claros y un caso de vocabulario:
- **u76** y **u75** (a2m01) dan por sabido el imperfetto (sección 1.2).
- **u57** (m07) y **u29** (m10) dan por sabido el imperativo de «Lei» (sección 1.2).
- **u72** (m05) da por sabido el presente de `stare` (u16, m06).
- **u65** (m08) usa `prendo / prendiamo` como fórmula. El verbo `prendere` no está en la lista de irregulares de u16 (andare, fare, stare, venire). Aceptable como fórmula, pero no está dicho.
- **u34** (m07) usa «barca» en un ítem («Tengo una barca») que no está en la unidad [comprobado].

### 1.4 Espiral o una sola vez

Conté en qué unidades aparece cada punto, como explicación (ficha o cápsula) y como ítem [comprobado]:

| Punto | Unidades con explicación | Ítems de repaso | Veredicto |
|---|---|---|---|
| Passato prossimo | A1: u58, u08 · A2: u75, u76, u77, u09, u78, u83, u87 | sí | **espiral** (bien) |
| Imperativo «tú» | A1: u62, u67 · A2: u100 | sí | espiral |
| Imperativo «Lei» | A2: u101 (la forma aparece en A1 sin explicar) | sí | **incompleto** |
| Preposiciones (a/in/di/da) | A1: u05, u06, u70 · A2: u93, u98, u81 | sí | espiral |
| Clíticos átonos (mi/ti, lo/la, gli, ne, ci) | A1: u71 · A2: u85, u86, u87, u88, u103 | sí | espiral; `ci` y `ne` solo reconocer |
| Ser/estar | A1: u108 | en A2 solo aparece en frases de ítems | **una vez** |
| Piacere | A1: u44 · A2: sin ficha; aparece en 19 ítems y 103 frases A2 | sí, sin explicación | **una vez** con eco |
| Stare + gerundio | A1: u72 | — | **una vez** |
| `a` personal | A2: u10 | — | **una vez** |
| Género y plural | A1: u54, u66 | sin repaso en A2 | una vez |
| Sonidos (c/g, sc, gli, gn/z, dobles) | A1: u18, u19, u20, u63, u64 | A2 solo tiene acentos (u102) | una vez |
| Congiuntivo | u12 (B1, huérfano); u106 dice que no hace falta | — | ausente (ver 4) |

**Opinión**: un curso que quiere «hablar, entender y escribir bien» necesita espiral para `piacere`, `ser/estar`, `stare+gerundio`, `a` personal, género y plural, y los sonidos. Hoy esos puntos se ven una vez y luego solo como eco en frases.

---

## 2. Explicaciones

### 2.1 Lo general [comprobado y opinión]

- **Castellano**: claro y correcto en la inmensa mayoría de los casos. Las fichas usan bien el contraste («El español dice…», «Error típico: …»).
- **Qué NO se dice**: sí se hace en la mayoría (por ejemplo, «no *sono mangiando», `u72`; «no *lo che», `u91`). Es el punto más fuerte del curso.
- **Longitud**: las fichas tienen mediana de 76 palabras (8.919 en total). Algunas son densas (`u64`, `u102`, `u107`): mezclan explicación, lista de errores, «qué practicas aquí» y situación. **[opinión]** Para un alumno, cinco líneas claras valen más que doce con jerga.
- **Cápsulas**: 104 cápsulas A1/A2; **45 son de vocabulario** y su texto es casi siempre una lista de palabras (`cap_err_voc_*`). No explican contraste. 12 cápsulas no tienen ninguna marca de contraste con el español [comprobado con script]. **[opinión]** Las cápsulas de vocabulario deberían decir qué confunde a un hispanohablante (`cosa/che cosa`, `libreria/biblioteca` ya lo hacen; la mayoría no).
- **Lenguaje interno** [comprobado]: «Qué practicas aquí» (33 fichas), «Situación del módulo» (33), «Válido y no es error» (23), «solo reconocer» en las metas de u84, u88, u95, u97, u101, u103; referencias internas «cierra g13 de A1» (u100), «cierra g16 de A1» (u107), «(sin repetir u73)» (u99); y, en u64, «Medimos la voz sintética Serena con pares mínimos…». Esto es texto de auditoría y no debe llegar al alumno.

### 2.2 Errores e imprecisiones

Ordenados por gravedad. Texto exacto entre comillas.

| # | Id | Texto exacto (abreviado) | Problema | Corrección propuesta | Seguridad |
|---|---|---|---|---|---|
| 1 | u12 frente a u106 | u12: «Credo che sia, no «credo che è»». u106: «penso che è (coloquial: «evitar en formal», no se marca como error)» | **Contradicción**: el mismo fallo es error en B1 y «válido» en A2. | Unificar: en A2, «penso che è» = «coloquial, evitar»; en B1, congiuntivo obligatorio (u12). | seguro (contradicción textual) |
| 2 | u88 | «Ne partitivo: obliga a repetir la cantidad y el participio concuerda con el objeto.» | Sobreafirma. `ne` no obliga a repetir la cantidad (se dice «Hai fratelli? Sì, ne ho.»). La concordancia del participio con `ne` es **opcional**, no obligatoria. | «Ne sustituye a un sustantivo con cantidad o sin ella. El participio puede concordar con `ne`, pero no es obligatorio.» | seguro (sin cantidad); probable (concordancia) |
| 3 | u98 | Lista de errores: «*lasciare di, *trattare di → smettere di, cercare di» | «trattare di» es correcto («il libro tratta di storia», «si tratta di…»). Lo señalado como error no lo es. | Quitar «*trattare di» de la lista. Ejemplo correcto: «Il libro tratta di storia». | probable |
| 4 | u98 | «Válido y no es error: penso a questo (válido; el error real es no usar ci)» | Contradictorio: dice que «penso a questo» es válido y, a la vez, que el error es no usar `ci`. | «Penso a questo» es correcto; con pronombre lo normal es «ci penso». | probable |
| 5 | u90 | «nessuno se apocopa: nessun libro» con la regla «que no empieza por s + consonante» | Regla incompleta. `nessun` se usa ante consonante (no impura) y ante vocal. `nessuno` ante z, gn, ps y s impura. | «Nessun + consonante (no impura, z, gn, ps) o vocal: nessun libro, nessun amico. Nessuno ante z, gn, ps, s impura: nessuno zio, nessuno studente.» | probable |
| 6 | u41 | «bello, buono, grande, piccolo, vecchio y nuovo van muchas veces antes» | Omite que `grande` ante singular pierde la -e (un **gran** libro). | Añadir: «un gran libro». | probable |
| 7 | u64 y ficha de dobles | «caro es «querido» y carro es «carro»» | En español «carro» es coche. Para el hispanohablante, «carro» en italiano confunde. | «carro» en italiano es carro de tiro o carreta, no el coche. | probable |
| 8 | cap_err_sc_palatal | «Sc ante i/e es un único sonido /ʃ/ (geminado entre vocales)» | «Geminado entre vocales» es falso para el caso general (`pesce`, `scena`: simples). Es doble en casos como `lascia`. | «/ʃ/ simple en pesce, scena; doble en lascia». | probable |
| 9 | cap_err_voc_numeri | «Sei (6) se escribe igual que «tú eres»» | Confuso: en italiano «sei» también es «tú eres». Dice mal la relación. | «Sei (6) se escribe igual que la forma italiana sei (tú eres): el contexto aclara.» | probable (claridad) |
| 10 | u18 | «ce = «che» /tʃe/, gi = «yi» /dʒi/» (en la meta) | «yi» en español suena /ʝ/, no /dʒ/. La ficha misma dice «j inglesa de jam». | Usar solo la descripción de la ficha («como la j inglesa de jam»). | probable |
| 11 | u22 y cap_err_voc_cibo | «falsos amigos burro y torta»; ««torta» es pastel, no una torta de pan» | `torta` no es un falso amigo claro (en italiano y en la mayoría del español es tarta). La frase sobre «torta de pan» depende de la variante. | Quitar `torta` de la lista de falsos amigos, o decir «en algunos países hispanos torta es bocadillo». | duda |
| 12 | u96 | Lista de errores: «firma, ricevuta, prelevare, versare, bancomat, codice fiscale, spedire (≠ «expedir»)…» | Mezcla palabras nuevas con falsos amigos, sin explicar cuál es el error. `firma` es correcta en italiano (firma). | Separar: «Palabras nuevas» y «Falsos amigos» (solo `spedire` ≠ `expedir`). | probable |
| 13 | u92 | «largo es «ancho» (lo largo es lungo)» | Enunciado confuso (dos «largo» en una frase). | «Largo = ancho (larghezza). Para la longitud se dice lungo.» | seguro (claridad) |
| 14 | u97 | «voy a llover» → «*va a piovere → pioverà (sto per = a punto de)» | «sto per» significa «estoy a punto de», no «voy a llover». La analogía confunde. | «Va a llover» se dice «pioverà» (futuro) o «sta per piovere» (inminente). | probable |
| 15 | u108 | «Sto stanco» o «sto d'accordo» se oyen en el sur de Italia | Afirmación regional no verificada. | Quitar la región; decir «se oye en el habla coloquial» o nada. | duda |
| 16 | u71 | «Los demás pronombres átonos son lo, la, li, le (para cosas y personas terceras) y gli, le (a él, a ella)» | Mezcla directos e indirectos en una frase, y deja `le` con dos funciones. | Separar en «directos: lo, la, li, le» e «indirectos: gli, le (a él, a ella; a usted)». | probable (didáctica) |
| 17 | u62 (ítem) | Ítem: «Prendi il tuo tempo prima di rispondere.» (para «Tómate tu tiempo») | Poco natural. Lo habitual es «Prenditi il tuo tempo». | Cambiar el ítem. | probable |
| 18 | u18 (ítem) | «Io ne ho visti tantissimi di concerti» | El «di» sobra; no es natural. | «Ne ho visti tantissimi». | probable |
| 19 | cap_err_voc_bar / u35 | «Menù y tè no cambian en plural…» | Correcto. Lo pongo para que conste que lo revisé. | — | — |
| 20 | u79 y u75 | «Válido y no es error: diceva, faceva (3.ª persona válidas)»; «Válido y no es error: veduto y perduto» | Es lenguaje de auditoría, no de alumno (ver 2.1). | Quitar, o pasar a una nota aparte. | seguro (forma) |

Otras imprecisiones menores que no pongo en la tabla: en u83 la regla «se elige por la función, no por la palabra conectora» es buena, pero la ficha no dice que `quando` + imperfetto no siempre es la norma; en u102 la lista «dammi, dimmi, -issimo» mezcla dos reglas distintas.

**Lo que está bien y lo he comprobado** (mínimo): u07 (`lo studente`), u13 (`ho venti anni`), u26 (`ventitré`, acento en `tré`), u44 (`mi piacciono`), u54, u59 (`sono le due`, `è l'una`, `e un quarto`), u66, u75 (`prendere → preso`), u76 (`è piaciuto`), u85 (`gli telefono`, `lo vedo`), u89 (`migliore`, `meglio`, `bellissimo`), u94 (`nel 2020`, `al terzo piano`), u95 (`si può`), u97 (`parlerò / parlerei`, `verrò`), u98 (`pensa a me`), u100 (`dammi`, `fallo`), u103 (`ci vogliono`), u107 (`perché` con acento).

### 2.3 Qué ve el alumno que no debería ver

Lista corta, para que se quite:
- «Qué practicas aquí:» (33 fichas): describe el objetivo técnico. Útil para el profesor, no para el alumno.
- «Situación del módulo:» (33): repite el texto del módulo.
- «Válido y no es error:» (23): lenguaje de auditoría.
- Referencias de sílabo «cierra g13 de A1» (u100), «cierra g16 de A1» (u107).
- «Medimos la voz sintética Serena con pares mínimos…» (u64) y «La voz es sintética: sus fonemas se comprobaron…» (u63).
- «Fuente: sillabo A1 de los enti certificatori» (u65) está bien en una nota de fuente, no dentro de la explicación.

---

## 3. Alineación: ¿los ejercicios practican lo que explica la ficha?

Leyenda: **Sí** = los ítems de la muestra prueban el punto. **Parcial** = prueban algo cercano o solo vocabulario del punto. **No** = prueban otra cosa.

Muestra: dos ítems por código (choice, cloze, reorder), elegidos con semilla fija de `items_A1.json` / `items_A2.json` [comprobado]. Cada unidad tiene 1–4 códigos; uso el código principal.

### 3.1 A1

| Unidad | Punto enseñado (ficha) | Qué practican de verdad los ítems | ¿Coincide? |
|---|---|---|---|
| u37 (m01) | Fórmulas de saludo y «Lei» | Vocabulario: «Buongiorno», «Come state oggi?» | Sí (vocabulario) |
| u60 (m01) | Mi chiamo, ti chiami | Ordenar «Come si chiama questa canzone?»; elegir «Io mi chiamo John» | Sí |
| u18 (m01) | c y g ante e/i, con h | Elegir «Forse non è giovane» frente a «ghiovane»; reordenar «He visto muchísimos conciertos» (ne + tantissimi) | Parcial (reordenar **no**) |
| u13 (m01) | Essere, avere | «Tu sei dolce», «Voi siete dolci» | Sí |
| u45 (m02) | Nacionalidades y países | Vocabulario: «Gli italiani mangiano…» frente a «Gli spagnoli…» | Sí (vocabulario) |
| u26 (m02) | Números; acento en tre | «Conta fino a trenta» (significado); «Un'ora ha sessanta minuti» | Parcial (no ortografía de «ventitré») |
| u14 (m02) | Verbos -are | «Tu pensi troppo»; «Lei non abita…» | Sí |
| u54 (m02) | Género (il latte, la mappa) | «Io odio il latte»; «Questa è una penna» | Sí |
| u55 (m02) | Un, uno, una, un' | «Ho bisogno di un'aspirina»; «uno yacht» | Sí |
| u66 (m02) | Plural | «Hai i biglietti?»; «Apri le porte» | Sí |
| u07 (m03) | il, lo, l', gli | «È lo zio di Tom»; «Dov'è lo zoo?» | Sí |
| u19 (m03) | sc y schi | Completar «disciplina»; reordenar «Tu la capisci?» | **No** (el sonido no se prueba en reordenar) |
| u49 (m03) | Objetos | «il dentifricio», «la matita» (vocabulario) | Sí (vocabulario) |
| u38 (m03) | Questo, quello | «Di chi è questo indirizzo?»; «per questa sera» | Sí |
| u32 (m03) | Colores | «Il telefono blu»; «macchina rosa» | Sí (vocabulario) |
| u53 (m03) | Idioma y estudio | «Questa frase contiene cinque parole» | Sí (vocabulario) |
| u21 (m04) | Familia | «Tom ha tre fratelli» | Sí (vocabulario) |
| u01 (m04) | Posesivo con artículo | «È piaciuta la tua idea»; cloze «la tua» | Sí |
| u02 (m04) | Grafía mio, tuo, suo | «Non è il mio» frente a «il mi»; reordenar «Mantieni la tua promessa!» | Parcial (prueba artículo y posesivo, no la grafía) |
| u41 (m04) | Adjetivos y concordancia | «È una buona notizia?» frente a «grassa», «nuova» (léxico) | Parcial (vocabulario, no concordancia) |
| u108 (m04) | Essere, no stare (sono stanco) | «Tom è triste»; «Tu sei triste» | Sí |
| u20 (m04) | gli (figlio, famiglia) | Completar «Ha tre figlie»; reordenar «Non vogliamo la guerra» | **No** (no prueba `gli`) |
| u71 (m04) | mi, ti (no te) | «Ti capisce ora»; «Come ti senti?» | Sí |
| u15 (m05) | -ere, -ire | «Noi non vendiamo birra» frente a «vendo»; «Tu vedi qualcosa?» | Sí |
| u25 (m05) | Días, meses, estaciones | «Io vengo a luglio» (mes) | Sí (vocabulario) |
| u59 (m05) | La hora | «Lavora dalle nove alle cinque e mezza» | Sí |
| u56 (m05) | Reflexivos | «Io non mi preoccupo per Tom» | Sí |
| u40 (m05) | Avverbi (mai, oggi) | «I russi non sorridono mai» (significado) | Sí (vocabulario) |
| u48 (m05) | Higiene | «Quante volte fai la doccia?» | Sí (vocabulario) |
| u72 (m05) | Stare + gerundio | «Tom sta urlando»; cloze «sta fumando» | Sí |
| u16 (m06) | Irregulares (vado, faccio) | «Voi sapete»; «Tu sai» | Sí |
| u17 (m06) | Volere, potere, dovere | «Noi dobbiamo» frente a «devo»; cloze «voglio» | Sí |
| u36 (m06) | Tiempo libre | «la chitarra» (vocabulario) | Sí (vocabulario) |
| u30 (m06) | Interrogativos | «Sai cosa vuol dire questo?» | Sí |
| u63 (m06) | gn y z | Reordenar «Come si prepara una lezione?»; «Vado a insegnare in Galles» | **No** (no prueba gn/z) |
| u50 (m06) | Ideas y sentimientos | «Mi piace parlare di amore» (vocabulario) | Sí (vocabulario) |
| u68 (m06) | Conectores (anche, e, ma) | «Anche io ti amo» | Sí |
| u69 (m06) | Acuerdo y duda | «Ovviamente è lei»; «Purtroppo» | Sí (vocabulario) |
| u23 (m07) | Vocabulario de la casa | «La televisione è un'industria» (frase absurda, con distractores «La cucina è un'industria») | Parcial (frase sin sentido) |
| u03 (m07) | C'è / ci sono | «Ci sono molte persone qui» | Sí |
| u24 (m07) | Ciudad y naturaleza | «Parigi è una città» frente a «strada», «stazione» | Sí (vocabulario) |
| u05 (m07) | a / in | «Voglio tornare in Spagna» | Sí |
| u06 (m07) | Preposición + artículo | «L'ho sentito alla radio»; «Nel giardino» | Sí |
| u57 (m07) | Direcciones | «Tom non è ancora qui» (qui/là, no direcciones) | Parcial |
| u34 (m07) | Transporte | «Ho una barca» (barca no está en la unidad) | Parcial |
| u70 (m07) | di, da, con, su, per | «Di chi sono?»; «Non ho tempo per scrivere» | Sí |
| u22 (m08) | Comida y bebida | «Amo la birra fredda» frente a pizza, carne | Sí (vocabulario) |
| u44 (m08) | Mi piace / mi piacciono | «Mi piacciono le rose rosse»; cloze «piace» | Sí |
| u35 (m08) | Bar y restaurante | «Dov'è il tè con il latte?» | Sí (vocabulario) |
| u65 (m08) | Vorrei, prendo | «Vorrei una mela» (significado); «Prendiamo un treno» | Sí |
| u04 (m08) | Avere con sensaciones | «Nancy ha paura dei cani» frente a «tiene» | Sí |
| u64 (m08) | Consonantes dobles | «Ken deve correre veloce» frente a «corere» (ortografía); reordenar «C'è un parrucchiere nell'hotel?» (sin doble) | Parcial (mezcla) |
| u46 (m08) | Frutas y condimentos | «La banana è dolce»; «il miele» | Sí (vocabulario) |
| u52 (m08) | Cocina | «Dov'è il tuo forno?» | Sí (vocabulario) |
| u31 (m09) | Ropa | «Questa camicia costa…»; «Quest'orologio è rotto» | Sí (vocabulario) |
| u42 (m09) | Dinero y compras | «soldi», «con me» | Sí (vocabulario) |
| u39 (m09) | Molto, poco, troppo | «Siamo davvero molto buone» (adverbio, no concordancia) | Parcial (la ficha enseña la concordancia de `molto`; el ítem prueba el significado) |
| u61 (m09) | Tónicos (con me, per te) | «per me» frente a «per io»; «da me» | Sí |
| u47 (m09) | Tiendas | «gelateria», «macelleria» (vocabulario) | Sí (vocabulario) |
| u27 (m10) | Cuerpo | «Mi fa male la spalla destra» (vocabulario) | Sí (vocabulario) |
| u33 (m10) | Clima | «Fa molto caldo oggi» (significado de caldo); «Non ci sono uomini sulla luna» | Parcial (no prueba `fare`) |
| u28 (m10) | Animales | «Io non ho un cane» (significado) | Sí (vocabulario) |
| u29 (m10) | Escuela y trabajo | «Per favore, legga quel libro» (usa imperativo «Lei» no enseñado) | Parcial |
| u43 (m10) | Salud | «Abbiamo bisogno di un'ambulanza» | Sí (vocabulario) |
| u51 (m10) | Naturaleza | «L'erba è verde»; «la terra» | Sí (vocabulario) |
| u58 (m11) | Passato prossimo (avere) | «John ha accompagnato Mary»; «Hai portato il libro» | Sí |
| u08 (m11) | Essere con movimiento | «Sei venuto in treno?»; cloze «È andato là?» | Sí |
| u62 (m11) | Imperativo tú | «Vieni a dirmelo» frente a «Viene» | Sí |
| u67 (m11) | non + infinitivo | «Non dire niente!»; «Non aspettare troppo» | Sí |
| u73 (m12) | Teléfono y tecnología | «La radio non funziona» (vocabulario) | Sí (vocabulario) |
| u74 (m12) | Correos y servicios | «Il pacco è qui»; «carta di credito» | Sí (vocabulario) |

### 3.2 A2

| Unidad | Punto enseñado | Qué practican de verdad los ítems | ¿Coincide? |
|---|---|---|---|
| u75 (a2m01) | Participios irregulares | «Ho letto questo libro» (con appena); cloze «letto» | Sí |
| u76 (a2m01) | Avere o essere | «È stato bello parlare con te»; «Hai pranzato?» | Sí |
| u77 (a2m01) | Reflexivos en pasado | «Marika si è sposata» | Sí |
| u09 (a2m01) | Concordancia del participio | «Siamo usciti dalla finestra»; «Siamo diventati» | Sí |
| u78 (a2m01) | già, non… ancora, più | «Non beve più» frente a «ancora» | Sí |
| u79 (a2m02) | Imperfetto: formas | «Decía que sí…» (diceva); cloze «nuotava» | Sí |
| u80 (a2m02) | C'era / c'erano | «C'erano alcune barche» | Sí |
| u81 (a2m02) | fa, da, fra | «È venuto qui dieci minuti fa» | Sí |
| u82 (a2m02) | Carácter (vocabulario) | «Non sono timido» (vocabulario, no concordancia) | Parcial |
| u83 (a2m03) | Passato frente a imperfetto | «Ho incontrato Tom mentre andavo a scuola» | Sí |
| u84 (a2m03) | prima di / dopo | «A volte è esitante prima di rispondere»; cloze «prima di dormire» | Sí |
| u85 (a2m04) | lo/la frente a gli/le | «Ma voi non lo conoscevate»; «Tom ha detto che non gli piace…» | Sí |
| u86 (a2m04) | Clítico pegado | «Non posso dirti la verità» | Sí |
| u87 (a2m04) | Concordancia con clítico | «Li avete visti?» frente a «visto» | Sí |
| u88 (a2m04) | ne | «Quante mail ricevi? Ne ricevo dieci» | Sí |
| u10 (a2m04) | Sin a personal | «Ho visto Tom oggi» frente a «Ho visto a Tom» | Sí |
| u11 (a2m05) | Comparativo con di | «Mangia più cibo di me»; «Sono più basso di voi» | Sí |
| u89 (a2m05) | migliore, meglio, -issimo | «Il mio migliore amico»; «tantissimo» | Sí |
| u90 (a2m05) | qualche + singular, nessun | «Avete qualche libro» | Sí |
| u91 (a2m05) | quello che | «quello che pensano»; cloze «tutto quello che» | Sí |
| u92 (a2m05) | Falsos amigos I | «La minestra sa d'aglio»; «I fiori sono nel vaso» | Sí (vocabulario) |
| u93 (a2m06) | di fianco a, accanto a | «Posso sedermi di fianco a lei?» | Sí |
| u94 (a2m06) | Fechas, horas | «È tornato alle sei»; «Aspetta fino alle sei» | Sí |
| u95 (a2m06) | si impersonal | «Non si può» | Sí |
| u96 (a2m06) | Oficinas y banco | «Tom è un impiegato»; «appuntamento» | Sí (vocabulario) |
| u97 (a2m07) | Futuro (solo reconocer) | «Tom non andrà da solo»; reordenar «dovresti smettere» (condicional, no marcado) | Parcial (la meta dice «solo reconocer» y el ítem produce condicional) |
| u98 (a2m07) | Verbos con preposición | «Pensa a me» frente a «in me» | Sí |
| u99 (a2m07) | Cultura y medios | «Odio la pubblicità» (vocabulario) | Sí (vocabulario) |
| u100 (a2m08) | Imperativo con pronombres | «Dammi il microfono» frente a «Dami» | Sí |
| u101 (a2m08) | Lei | «Ascolti, professore, la mia domanda»; «Mi scusi» | Sí |
| u102 (a2m08) | Acentos | «Questo ti può servire»; «Mangia più verdura» | Parcial (acentos sí; dobles no) |
| u103 (a2m09) | ci vuole, ci metto | «Per preparare la valigia ci vogliono venti minuti» | Sí |
| u104 (a2m09) | Falsos amigos II | «Amo questa azienda»; «George lavora in una grande fattoria» | Sí (vocabulario) |
| u105 (a2m09) | Viaje | «Siete tutti pronti per la gita» (vocabulario) | Sí (vocabulario) |
| u106 (a2m10) | Opinión sin congiuntivo | «Sono d'accordo al cento percento» (la norma es «per cento»; probable) | Sí (revisar la forma) |
| u107 (a2m10) | perché, per + infinitivo | «Perché nessuno mi aiuta?»; «Per che…» (error) | Sí |

**Resumen** [comprobado]: en la muestra, **11 de 107** unidades quedan «No» o con una parte «No» en lo que prueban los ítems (u18, u19, u20, u63, u64, u34, u23, u57, u33, u29, u97), y 20 más quedan «Parcial». Las que mejor coinciden son las de gramática A2 (auxiliares, clíticos, participios) y las de vocabulario, que coinciden en tema aunque no siempre en dificultad.

---

## 4. Cobertura contrastiva: puntos calientes del hispanohablante

Estado según fichas, cápsulas e ítems [comprobado con búsqueda en el texto]. «Bien», «Flojo», «Ausente».

| Punto | Dónde está | Estado | Nota |
|---|---|---|---|
| a personal (`vedo Marco`) | u10 (a2m04) | **Bien**, pero una sola unidad | 167 ítems; sin repaso. |
| Preposiciones a/in/di/da | u05, u70 · u93, u98, u81 | **Bien** | Espiral. |
| Auxiliar essere/avere y concordancia | u58, u08 · u75–u77, u09, u87 | **Bien** | Lo mejor cubierto. |
| il/lo/i/gli | u07, u55, u66 | **Bien** | Sin repaso en A2. |
| Preposiciones articuladas | u06 · u94 | **Bien** | |
| Posesivo con artículo | u01, u02 | **Bien** | u02 prueba poco la grafía. |
| gli/le y combinados | u85, u86 · (combinados: planned B1) | **Flojo** | Los combinados (`glielo`) no están. |
| ci y ne | u03 · u88, u103 (solo reconocer) | **Flojo** | `ci` de lugar y `ci vado` no se producen. El plan «Ci y ne» en `course.json` (planned) no está construido. |
| piacere | u44 · eco en A2 | **Bien** (A1), **flojo** (A2) | En A2 aparece en 103 frases pero sin explicación. |
| ser/estar → essere/stare | u108, u13 | **Bien** | Una vez. |
| stare + gerundio | u72 | **Bien** | Orden invertido (sección 1). |
| andare a + infinitivo (`vado a studiare`) | solo en u86, u97, u107 como uso | **Ausente** como estructura | No hay explicación propia. |
| tenere / avere | u04 | **Bien** | |
| c'è / ci sono | u03 · u80 | **Bien** | |
| Geminadas y ortografía | u64, u102 · sonidos u18–u20, u63 | **Flojo** | La pronunciación no se evalúa; la ortografía sí, en parte. |
| Género de cognados | u22, u54 | **Flojo** | Se enseña el género irregular; no la regla de los cognados. |
| Falsos amigos | u22 (2), u92 (9), u104 (10) | **Bien en lista**, sin uso contrastivo | Son listas, no explicaciones de uso. |
| Congiuntivo tras credo/penso che | u12 (B1, huérfano); u106 | **Ausente** en A1–A2 (correcto según el sílabo) y **inconsistente** | Ver 2.2, error 1. |
| da / fa / per temporal | u81 | **Bien** | |
| venire / andare | u16, u17, u86 | **Parcial** | `venire a` no se trabaja. |
| anche / neanche / nemmeno | u68 (anche) · ninguna unidad con neanche/nemmeno | **Ausente** (neanche/nemmeno) | El sílabo A2 lo marca como «parcial» (g45). |
| molto / tanto concordancia | u39 | **Bien** (ficha) y **flojo** (ítems) | Ver tabla 3.1. |
| qualche + singular | u90 | **Bien** | |
| Partitivo (`del pane`, `dei libri`, `ho del tempo`) | ninguna | **Ausente** | Solo aparece «un po' di pane» (u39). Es un error muy frecuente en hispanohablantes. |
| Discurso indirecto | ninguna | **Ausente** | El sílabo A2 lo deja «parcial» (g39). |
| Condicional de cortesía (`vorrei`, `potrei`) | u97 (solo reconocer) | **Flojo** | El CILS A2 pregunta «Ti piacerebbe vivere in Italia?». |

---

## 5. Destrezas por módulo

### 5.1 Qué hace el alumno en cada módulo [comprobado con `course.json`, `speaking.json`, `readings.json`]

Hablar = tareas orales y juegos de rol. Escuchar = ítems con audio y lecturas con audio. Leer = entrada, textos reales y lecturas extra. Escribir = un texto de 40–60 palabras por módulo. «Preguntas por voz» = `iq` en `speaking.json`.

| Módulo | Hablar (tareas / juegos de rol) | Escuchar | Leer (textos) | Escribir | Preguntas por voz |
|---|---|---|---|---|---|
| m01 Saludar | 0 / 2 | ítems con audio | entrada + 2 extra | mensaje corto | 6 |
| m02 Datos | 1 / 2 | ítems | entrada + 3 | formulario | 5 |
| m03 Clase | 0 / 2 | ítems | entrada + 2 | 3–4 frases | 6 |
| m04 Familia | 2 / 0 | ítems | entrada + 2 | 4 frases | 6 |
| m05 Rutina | 1 / 0 | ítems | entrada + 3 | 4 frases | 4 |
| m06 Planes | 0 / 2 | ítems | entrada + 2 | mensaje | 6 |
| m07 Casa y ciudad | 1 / 2 | ítems | entrada + 4 | 4 frases | 4 |
| m08 Comer fuera | 0 / 3 | ítems | entrada + 3 | pedido | 6 |
| m09 Compras | 0 / 2 | ítems | entrada + 2 | 4 frases | 6 |
| m10 Cuerpo, tiempo | 1 / 1 | ítems | entrada + 2 | 4 frases | 4 |
| m11 Pasado y órdenes | 1 / 0 | ítems | entrada + 2 | 4 frases | 4 |
| m12 Teléfono, trámites | 0 / 2 | ítems | entrada + 5 | mensaje | 6 |
| a2m01 Pasado | 1 / 2 | ítems | entrada + 3 | e-mail 40–60 | 10 |
| a2m02 Antes | 2 / 2 | ítems | entrada + 3 | descripción | 15 |
| a2m03 Anécdota | 1 / 2 | ítems | entrada + 3 | relato | 11 |
| a2m04 Pronombres | 1 / 2 | ítems | entrada + 3 | nota | 11 |
| a2m05 Comparar | 2 / 2 | ítems | entrada + 5 | texto de compra | 15 |
| a2m06 Trámites | 1 / 3 | ítems | entrada + 6 | texto con lugares | 10 |
| a2m07 Planes | 1 / 3 | ítems | entrada + 7 | texto con futuro | 11 |
| a2m08 Favores | 1 / 2 | ítems | entrada + 4 | instrucciones | 10 |
| a2m09 Viajar | 1 / 4 | ítems | entrada + 7 | texto de viaje | 11 |
| a2m10 Trabajo, salud | 1 / 3 | ítems | entrada + 4 | texto de síntomas | 10 |

**Observaciones** [comprobado]:
- **Hablar** se practica sobre todo con juegos de rol donde la app habla la otra voz y tú respondes «desde el español» (así lo dice `SpeakingScreen.tsx`). No hay interlocutor que responda a lo que dices.
- **Escuchar**: en A1 hay 1.909 ítems con audio (17 %); en A2, 298 (5 %). Casi todos son «escucha la frase y elige cómo se escribe» [comprobado]. Las lecturas con audio son 29 de 150. La voz es sintética (`Serena`) y «un nativo no la verificó» (`ls_…` y `cap_err_…`).
- **Leer** está bien: cada módulo tiene entrada y textos.
- **Escribir**: un texto por módulo, autoevaluado al marcarlo. El detector de errores de escritura (`web/src/writing/detect.ts`) cubre solo 18 de los 107 códigos A1/A2, y el banco de frases tiene 100 entradas.

### 5.2 La Salida frente a las pruebas CILS y PLIDA

**Hablar, CILS A1** (`biblioteca/…/a1_cils-siena_produzione-orale-oficial.txt`): Prueba 1 es conversación cara a cara (presentarte, edad, dónde vives, estudios o trabajo, gustos, deporte, tiempo libre; 2–3 min). Prueba 2 es un monólogo de 1,5 min sobre un tema o una imagen.
- La app cubre bien el **monólogo** (`ht_mi_presento`, `ht_descrizioni`, `ht_settimana`: 3–5 min con preguntas guía). Coincide con la Prueba 2.
- La **conversación** de la Prueba 1 la cubren solo las preguntas guía, sin interlocutor real. Es un monólogo con guion.

**Hablar, CILS A2**: Prueba 1 incluye «Quando hai fatto le tue ultime vacanze? Ti sei divertito/a?» (pasado con reflexivo) y «Ti piacerebbe vivere in Italia? Perché?» (condicional y justificación). La app no tiene condicional productivo (u97: solo reconocer) ni tarea de «últimas vacaciones» con pasado reflexivo.

**Hablar, PLIDA A2** (`a2_plida_prova-esempio-parlare.txt`): tres partes en 15 min.
1. Presentación (2 min).
2. **Interacción entre candidatos**: «Volete organizzare una festa a sorpresa… DOVETE DECIDERE INSIEME» (dónde, qué cocinar, qué regalar). Es negociación y decisión conjunta.
3. **Entrevista con información**: un programa de excursión (horario, precio, qué incluye) y responder al amigo que llama.

La app no tiene la parte 2 (decidir juntos) ni una tarea de información incompleta con respuesta libre. El juego de rol de «reservar» (`rp_albergo`, `rp_trattoria`) es un guion, no una negociación.

**Escribir, PLIDA A2** (`a2_plida_prova-esempio-scrivere.txt`): dos partes de **55 a 75 palabras** cada una. Parte 1: un mensaje a un amigo que vive en tu casa (dónde vas, qué comprar, qué hacer en casa). Parte 2: responder a un mensaje de un amigo que no ves desde hace años (qué haces, qué hiciste, proponer quedar).
- La app pide **40–60 palabras** por módulo, una sola tarea y con **restricciones de forma** («usa al menos 3 verbos con avere, 2 con essere…»). Es más corta y, sobre todo, mide la forma pedida y no la comunicación.
- La parte 2 de PLIDA (responder y proponer) no aparece como tarea de la app.

**Escribir, CILS**: la prueba de producción escrita de A1 usa hojas de temas que no están en `biblioteca/`; no puedo compararla con precisión. CILS A1 y A2 en el cuaderno son sobre todo «completa el texto con la forma correcta» (verbos, adjetivos, auxiliares), que la app ya practica con cloze.

**Veredicto** [opinión, con datos]: la Salida **es comunicativa en parte**. Monólogo y mensaje corto: sí. Conversación con un interlocutor, negociación, responder a un mensaje y registrar un trámite con preguntas inesperadas: no. Y la evaluación es **autoevaluada**: «Lo que dice escribir o hablar se da por hecho al completarlo: nadie lo corrige, tú te autoevalúas» (`ProgressScreen.tsx`).

### 5.3 Funciones del programa que quedan solo «en papel»

Según `syllabus-a1.json` y `syllabus-a2.json` [comprobado]:
- **A2 `f21` «dejar un mensaje en un contestador»**: marcado `gap`. No hay ejercicio.
- **A2 `f13` «reservar una mesa, pedir un plato»**: `partial`. «La mesa y el plato solo se leen y escuchan; ningún juego de rol ni tarea obliga a reservar o pedir en un restaurante.»
- **A2 `f23` «trámite en oficina pública (comune, anagrafe, questura)»**: `partial`. Solo hay correos y ventanilla.
- **A2 `f04` «hablar de experiencias de estudio y de trabajo»**: `partial`. Solo se lee en la entrada de a2m10.
- **A2 `g39` discurso directo** («Mi ha detto: …»): `partial`. «No hay unidad ni tarea que ejercite el discurso directo.»
- **A2 `g29` exclamaciones** («Che bello! Che peccato!»): `partial`. «Ningún juego ni tarea obliga a producir…»
- **A2 `g25` `se` + presente** (hipótesis): `partial`. «Evidencia 1 de 15 frases.»
- **A2 `g31` condicional de cortesía**: `partial`. «Evidencia 14 de 25 frases; se ejercita poco.»
- **A1 `f10` pedir permiso, invitar, agradecer, disculparse**: marcado «covered» con `units: []`. El sílabo no cita ninguna unidad para la función. [comprobado]
- **A1 `f05`, `f09`, `f11`**: también «covered» sin unidad (`units: []`).
- ** Ficha de CILS A2 `t21`** (formatos de examen: dictado con huecos, transformar, emparejar, reconstruir): `deferred`.

**Opinión**: el sílabo A1 declara «covered» 63 de 67 requisitos, pero **18 de esos 63 no citan ninguna unidad** (`units: []`): f01, f02, f03, f05, f09, f10, f11, f12, f13 y t01–t09 [comprobado]. Esos requisitos quedan validados por las lecturas, no por una práctica propia. Eso debería verificarse.

---

## 6. Vocabulario

### 6.1 Cantidad y selección [comprobado + opinión]

- Hay **unas 50 unidades de vocabulario** A1 y A2. Las listas de la primera línea de la ficha van de 1 a 19 palabras; la mediana es de 11 [comprobado con script; cuenta aproximada].
- **Unidades largas**: u22 (comida y bebida, 19), u24 (ciudad y naturaleza, 17), u31 (ropa, 17), u27 (cuerpo, 17), u28 (animales, 18), u29 (escuela y trabajo, 18), u50 (ideas y sentimientos, 18), u46 (frutas, verduras, condimentos, 17), u51 (naturaleza, 17), u53 (idioma y estudio, 17), u96 (oficinas y banco, 17).
- **Temas repetidos**: `u24` y `u51` son «naturaleza» en dos unidades. `u29` y `u53` son «escuela». `u46` y `u52` son «comida». **[opinión]** Reagruparlos evita repetir y da más espacio a lo que falta.

### 6.2 Series cerradas presentadas de golpe [comprobado]

- **u25**: días, meses y estaciones en una sola unidad (7 entradas con 3 series de 7, 12 y 4 nombres).
- **u26**: números 0 a 16, decenas y `cento`, `mille`, `mila` en una sola unidad.
- **u28**: animales (18) en una lista.
- **u21**: familia (14 nombres) en una lista.
- **u29**: escuela y trabajo (18).
- **u50**: 18 nombres abstractos.
Esto no es un error, pero las series cerradas se olvidan si no se repasan. Conviene dividirlas en 2–3 sesiones con uso en frase.

### 6.3 Palabras muy frecuentes ausentes [comprobado con cautela]

Usé la lista de subtítulos `opensubtitles_hermitdave_it-50k-2018.txt` (de `biblioteca/05`). Es sesgada (mucho registro coloquial e insultos), así que solo sirve como indicio. De las 400 más frecuentes, **102 (con más de dos letras) no aparecen en ninguna ficha ni cápsula A1/A2**, y **54 de ellas tampoco aparecen en las lecturas** [comprobado con script; la lista incluye también formas elisas como `dell'`, `all'` y groserías]. Las útiles para un curso (sin contar las conjugaciones y los registros malsonantes) son: `tutti/tutte`, `volta/volte`, `modo`, `posto`, `caso`, `tipo`, `trovare`, `neanche/nemmeno`, `comunque`, `davvero`, `così`, `altro/altra`, `cose`, `mondo`, `sembra(re)`, `capire` (aparece en fichas, pero no como verbo de uso).

Para la selección final, **[opinión]** el mejor recurso es la lista KELLY de `biblioteca/05/frecuencia/` (tiene nivel CEFR por palabra), que hoy no se usa para validar el vocabulario de A1 y A2.

---

## 7. Textos y preguntas

### 7.1 Naturalidad y nivel [comprobado y opinión]

- **150 lecturas**: 72 A1 (mediana 63 palabras) y 78 A2 (mediana 75,5). **109 son de la IA** («Texto escrito por la IA (Claude) para esta app») y **41 son de libros abiertos** (Piacere!, Leggiamo, Tutt* a tavola!) [comprobado en `readings.json`].
- Las de libros abiertos suenan más natural. Las de la IA suenan a guion: frases cortas, presente casi siempre, las mismas fórmulas («Ciao, mi chiamo…», «Bene, grazie»), y a veces la IA se sale del nivel.
- **Ejemplos buenos** [opinión]: `ls_a2hito_01` («Un viaggio a Firenze»): tiene concordancia de género («Io ci sono stata»), tiempos, precios, horas y una negociación real en pocos turnos. `rd_a2m01_a` («Che cosa hai fatto ieri?»): pasado con dos auxiliares en contexto.
- **Ejemplos con problemas**: `rd_ciao` tiene una frase pegada («Benone!») poco natural para A1, pero es entendible. `ls_m06` («Che cosa fai sabato?») tiene un diálogo bien hecho pero la pregunta «¿Por qué Sara quizás no va?» no tiene respuesta en el texto (sección 7.2).

### 7.2 ¿Las preguntas miden comprensión? [comprobado]

- **705 preguntas**, todas con 3 opciones.
- **Personas que no aparecen en el texto**: 67 preguntas (9,5 %) en 39 textos. Ejemplos exactos:
  - `rd_stasera`: «¿Qué hace Sara los jueves?» → «Da clases de yoga». En el texto solo hablan Vittoria y su interlocutor, que dice «Tutti i giovedì do lezioni di yoga». No hay Sara.
  - `ls_m03`: «¿Qué le pide Anna a Luca primero?» → «Un bolígrafo». El texto no tiene Anna ni Luca.
  - `ls_m04`: «¿Cómo es el padre de Sara?» → «Alto y simpático». El texto dice «È mio padre. Si chiama Giorgio». No hay Sara.
  - `ls_m06`: «¿Por qué Sara quizás no va?» → «Está cansada porque estudia mucho». El texto dice «Sara è stanca perché studia molto», pero no que esa sea la razón de no ir.
- **Sesgo de respuesta** [comprobado]: la respuesta correcta está en la posición 0 en 323 casos (46 %), en la 1 en 289 (41 %) y en la 2 en 93 (13 %). Con tres opciones, deberían ser cerca de un tercio cada una. Un alumno que adivine la 1.ª o la 2.ª acierta más de lo que debería.
- **La respuesta es la opción más larga** en 376 casos (53 %).
- **Falta el campo `evidence`** (la frase de apoyo) en 120 de 705 preguntas.
- **Tipo de comprensión** [opinión]: la mayoría pide localizar un dato literal (qué hora, qué color, qué precio). Hay pocas inferencias (por qué, qué quiere decir) y cuando las hay, como en `ls_m06`, a veces no están bien planteadas.
- **Audio**: las 29 lecturas con audio son las que miden «entender» de verdad. Están en la lista de `listen`, pero no hay un examen de audio tipo CILS («anuncio + 3 opciones»).

---

## 8. Si diseñara este curso desde cero: cambios por impacto

Ordenados por impacto en el aprendizaje. Los tres primeros son arreglos que hoy tienen efecto negativo directo.

1. **Arreglar las preguntas con personas ausentes** (67 preguntas, 39 textos) y las 120 sin `evidence`. Añadir un control automático: cada nombre de la pregunta debe aparecer en el texto. Enseñan a leer mal. Impacto: alto.
2. **Quitar el sesgo de respuesta** (posición 0/1/2 y la más larga). Barajar opciones con un generador y hacer que las opciones tengan longitud parecida. Impacto: alto (mide adivinar).
3. **Auditar la alineación ítem-punto** (sección 3): retirar o reescribir los ítems que no prueban la forma de la unidad (u18, u19, u20, u63, u34, u23, u57, u33, u29, u97). Regla automática: la forma objetivo aparece en la frase correcta y no en las incorrectas. Impacto: alto.
4. **Arreglar las tres inversiones de prerrequisito**: mover el presente de `stare` antes de u72, o quitar `stai`/`sto` de u72 hasta después de u16; mover el imperfetto (u79) antes de u76, o quitar `dovevo/potevo` de u76; enseñar el imperativo de «Lei» (`vada`, `legga`) en m07 o quitar esas formas de u57 y u29. Impacto: alto.
5. **Añadir un bloque de partitivo** (`del/della/dei/delle`, `un po' di`) en A1 (m06 o m09), con ítems de producción. Es un error frecuente del hispanohablante y no está en el curso. Impacto: alto.
6. **Pasar `ci` y `ne` de «solo reconocer» a producción**: al menos 10 ítems cada uno de producción con respuesta escrita (`ci vado`, `ci penso`, `ne ho due`). Construir la unidad «Ci y ne» que ya está planificada. Impacto: alto.
7. **Quitar el lenguaje interno de las fichas** (23 «Válido y no es error», 33 «Qué practicas aquí», 33 «Situación del módulo», las referencias «cierra g13/g16», «Medimos la voz…»). Reescribir cada ficha en forma «Di: … / No digas: …» con una línea de contraste con el español. Impacto: alto para el alumno; bajo para el repositorio.
8. **Corregir las imprecisiones de la sección 2.2** (errores 1 a 16), empezando por la contradicción u12/u106 y por la regla de `nessuno` (u90). Impacto: medio-alto.
9. **Revisión por un hablante nativo** de las 107 fichas, las 104 cápsulas y las 150 lecturas, con tres criterios (correcto, natural, del nivel). Hasta entonces, nada debería llamarse «validado» más allá de «revisado por IA». Impacto: alto (es la única garantía real de corrección).
10. **Hacer la Salida interactiva en A2** según PLIDA parlare: una tarea de decidir juntos y una de información incompleta, con un interlocutor simulado que responde a lo que dices (o dos voces grabadas). Impacto: alto para «hablar».
11. **Escribir en A2 con tareas de 55–75 palabras** como PLIDA (un mensaje que responder y un mensaje que dejar), y cambiar «usa al menos 3 verbos…» por una lista de comprobación, no por un requisito. Impacto: alto para «escribir».
12. **Espiral para los puntos que hoy se ven una vez**: `piacere`, `ser/estar`, `stare + gerundio`, `a` personal, género y plural, y sonidos. Ítems de repaso en los módulos siguientes. Impacto: medio-alto.
13. **Escuchar con audio real**: subir el audio en A2 (hoy 5 % de los ítems) y añadir pruebas tipo CILS (anuncio o diálogo corto + 3 opciones). Hoy la voz es sintética; usar grabaciones con licencia y revisadas. Impacto: medio-alto para «entender».
14. **Cierre con más frases y acumulativo**: hoy son unas 12 frases de un solo módulo. Subir a 20 y mezclar al menos un módulo anterior. Impacto: medio.
15. **Pasado en A1 antes**: `ho + participio` mínimo en m06 o m07, con el `avere` de u58, y dejar `essere` para m11. Impacto: medio.
16. **Reemplazar las lecturas de A2 usadas en A1** (u08, u29, u42, u44) por textos de A1, y las entradas A1 de a2m04 y a2m05 por textos de A2 o declarar que son repaso. Impacto: medio.
17. **Dividir las series cerradas** (días y meses; animales; familia; escuela; números) en 2–3 sesiones con uso en frase; reagrupar los temas repetidos (naturaleza, escuela, comida). Impacto: medio.
18. **Vocabulario validado con KELLY** (con nivel CEFR) y añadir las palabras frecuentes que faltan: `tutti/tutte`, `volta`, `modo`, `posto`, `caso`, `tipo`, `trovare`, `neanche/nemmeno`, `comunque`, `davvero`. Impacto: medio.
19. **Diálogos menos de guion**: revisar a fondo las 109 lecturas de la IA, con más marcadores de conversación (`allora`, `beh`, `dai`), y usar más lecturas de Piacere! y Leggiamo (ya en la biblioteca, licencia no comercial). Impacto: medio.
20. **Revisar las traducciones al español de los ítems**: la mitad de los ítems A2 (`translation_kind = llm`, 2.968 de 5.542) tienen traducción hecha por IA. Ejemplo: «Amo il suo profumo!» → «¡Amo su perfume!» (debería ser «¡Me encanta su perfume!»). Impacto: medio.
21. **Cápsulas de vocabulario como contraste**, no como lista: 45 cápsulas de vocabulario son listas; 12 cápsulas no tienen marca de contraste. Impacto: medio.
22. **Ampliar el detector de escritura** de 19 códigos a los que tienen ítems y fichas (hoy 18 de 107). O usarlo como control de calibración con el banco de 100 frases. Impacto: medio-bajo.
23. **Eliminar u12 o moverlo a B1**. Hoy está huérfano y su contenido contradice u106. Impacto: bajo (pero evita una contradicción).

---

## 9. Qué comprobé y qué no

**Comprobado (con evidencia en esta nota)**:
- Textos de las 107 fichas A1/A2, de las 104 cápsulas A1/A2 y de las 150 lecturas (leídas, no solo contadas).
- Muestra de ítems: dos por código de error, para cada unidad A1/A2 (de 16.517 ítems).
- Cifras: posiciones de respuesta, nombres ausentes en el texto, conteos de lenguaje interno, cobertura del sílabo, longitudes, presencia de puntos calientes en fichas y cápsulas.
- Prerrequisitos fuera de orden: u72 frente a u16; u76 frente a u79; u57, u29 frente a u101; u08, u44, u42, u29 con lecturas A2.
- Código de la app: pantallas de Hablar, Escribir, Salida, Cierre (son autoevaluadas) y el detector de escritura.

**Opinión experta (no medida)**:
- Qué orden de pasado sería mejor.
- Qué ejercicios de Salida y de escritura convienen (sección 5 y cambios 10 y 11).
- Qué lecturas suenan natural y cuáles a guion. Lo he juzgado yo, sin nativo.
- La lista de palabras frecuentes que faltan (la base es una lista de subtítulos, sesgada).

**No comprobé**:
- Ninguna corrección de italiano con un nativo. Todo lo marcado «probable» o «duda» necesita revisión.
- No escuché los audios. Revisé solo que estén en el catálogo y que su texto corresponda; la calidad sonora no la juzgué.
- No revisé las pruebas CILS A1 de producción escrita (sus hojas de temas no están en `biblioteca/`).
- No medí aprendizaje real ni usé a ningún alumno: la secuencia, la espiral y la dificultad son juicios.
- No revisé los 16.517 ítems uno por uno: la alineación de la sección 3 es una muestra de dos por código.
- No comparé con cursos completos de referencia (Nuovo Espresso, Dieci, Nuovo Contatto, Al dente) más allá de lo que ya está en las notas de `research_notes/`.
