# Dudas sobre el contenido en italiano

Cosas de las fuentes de NotebookLM que no se deben copiar sin verificar. Cada una se resuelve antes de pasar a `validated`.

1. **atmosfera / atmósfera (fuente 79103ab3, tabla de heterotónicas)**: las columnas L1/L2 traen la IPA invertida y el texto dice "de llana en español a esdrújula en italiano", al revés. Lo correcto: español atmósfera (esdrújula), italiano atmosfera (llana). No usarla hasta confirmarla con un diccionario.
2. **adesso / adrede (misma fuente, "falsos amigos prosódicos")**: no son un par de falso amigo (adesso = ahora, adrede = a propósito). Descartado.
3. **"Penso a questo" como calco**: es italiano gramatical. El error real es no pronominalizar con *ci* donde se espera. Reescribir el ejemplo de `ERR_CLITIC_CI`.
4. **"Vado a la mia casa" (fuente 5f4ef3d8, ejemplo del SLM)**: "a la mia casa" no es italiano; el contraste útil es "a casa mia" frente a "a mi casa". Candidato a código propio, aún sin crear.
5. **siete/sette**: en español "siete" también es el numeral 7, no solo el verbo ser. Preferir nono/nonno, pala/palla, copia/coppia.
6. **Niveles CEFR de ERR_PERSONAL_A, ERR_PREP_PENSARE, ERR_FALSE_FRIEND, ERR_GEMINATE, ERR_HETEROTONIC**: la fuente no los indica; los valores actuales son estimaciones.
7. **telefono**: la fuente lo lista como heterotónica pero el acento recae en la misma sílaba (solo cambia el timbre de la vocal). No cuenta como `ERR_HETEROTONIC`.

## Ampliación de la taxonomía (fuentes a3d81c5f, 2c06bfeb, 667a65f8, 7bb78aa1)

8. **"100 errores comunes" mezcla errores de angloparlantes**: avere fame/caldo/freddo/sonno/paura/bisogno, "Sono trent'anni", "essere d'accordo" y sapere/conoscere usan en español la misma estructura que en italiano; no son calcos del español y no se incluyeron. Tampoco portare/prendere, sentire/ascoltare, cercare/trovare, imparare/insegnare, restare/lasciare.
9. **Indicativo tras opinión/deseo (#51, #52, #57…)**: la propia fuente aclara que el indicativo aparece en el habla coloquial; el congiuntivo es la norma del italiano estándar cuidado. Los ítems deben decir "estándar formal", no "incorrecto".
10. **Quando + futuro (#58)**: el calco real del español es el contrario del que muestra la fuente (en español "cuando llegue" lleva subjuntivo; en italiano "quando arriverò"). **Resuelto**: lo cubre `ERR_CONGIUNTIVO_OVERUSE_TEMPORAL`, con el contraste de Aula Fácil.
11. **Italianamente**: "attualmente" no es falso amigo (= actualmente), "assistere" es ambiguo, y su ejemplo "He comido pizza ayer" mezcla variedades del español. Descartados.
12. **Voseo**: las fuentes de Un Italiano Vero usan voseo ("Querés", "imaginás"); no copiar su redacción (la interfaz usa tuteo).
13. **Formas erróneas construidas por nosotros** (la fiore, i gattos…) están marcadas en `notes`: las fuentes dan solo la forma correcta.
14. **Fonética**: ERR_SC_PALATAL, ERR_GLI_PALATAL, ERR_C_G_PALATAL y ERR_Z_AFFRICATE salen de descripciones en prosa; falta confirmar la IPA y el patrón de error real (yeísmo chileno) con audio antes de validarlos.

## Ampliación con fuentes académicas (6b81be03, df243994, 09f91a6f, 25e38e9a, 88ea1c0a, daedf2c6)

15. **Aula Fácil, ejercicios**: la clave del ejercicio 6 repite la del 7 y hay erratas ("Ti ciamo", "lésame", "peor"). Solo se usó su tabla de contrastes, no los ejercicios.
16. **Congiuntivo en interrogativas indirectas (a.4)**: la fuente dice "Mi domando se… sia"; en el uso real el indicativo también es normal. No se creó código. Lo mismo para `ERR_CONGIUNTIVO_SUPERLATIVE` y `ERR_CONGIUNTIVO_IMPERSONAL`: son norma formal, no errores absolutos.
17. **Formas erróneas construidas**: ERR_CONGIUNTIVO_OVERUSE_*, ERR_CLITIC_DOUBLING (ejemplo principal), ERR_INDIRECT_PRONOUN_GENDER, ERR_PARTICIPLE_AGREEMENT_CLITIC, ERR_POSSESSIVE_SPELLING y ERR_PREP_ARTICLE_CONTRACTION usan ejemplos nuestros; los reales de aprendices (Lancione) van en `notes`.
18. **Lancione 2025**: marca con * las formas erróneas y mezcla errores de italófonos; solo se tomaron los de hispanohablantes. No se leyó el cuerpo completo del artículo, solo los pasajes sobre artículos, preposiciones, pronombres, auxiliares, ortografía y comparativos.
19. **Arias Bedoya 2021**: es una descripción teórica; los ejemplos numerados no vienen en el texto. De ahí solo se tomó lo que cita de Falcinelli sobre *magari*.
20. **Pandolfi 2026 y Barbasán 2021**: solo se leyó el resumen. Pandolfi estudió hablantes de Buenos Aires; el patrón en hablantes chilenos no está confirmado. Barbasán propone clasificar los errores léxicos como interlingüísticos/intralingüísticos y de forma/de significado; es un posible campo futuro, no se agregó.
21. **Oviedo**: es un libro de ~720 mil caracteres; se leyeron solo los pasajes que comparan con el español (búsqueda por palabras clave), no el libro completo.
22. **Fuentes sin leer**: Partículas/Particelle (0a34e3e6), componente fónico para italófonos (e81bdbbc), "Por qué mi español suena a italiano" (5e7eade4; es italófono→español), f3cfa69f (aparente duplicado de daedf2c6) y el resto.

23. **`oceano` como heterotónica (fuente 79103ab3 y catálogo)**: dos auditores IA independientes y el revisor final indican que *oceano* [oˈtʃɛano] y *océano* [oˈθe.a.no] llevan el acento en la misma sílaba (*ce*), así que no sería heterotónica. Sin confirmar con un diccionario; mientras tanto la regla `eterotonica` tiene 1 de 8 aceptadas.
24. **Auditoría IA, no nativa**: ver `docs/fase2-auditoria.md`.

## Revisión completa de A1 y A2 (2026-12-15)

Dudas que dejó la revisión de `planes/2026-12-15-revision-a1-a2.md`. No se cambió nada en estos puntos; un hablante nativo debería confirmarlos.

25. **«Stare» + adjetivo de estado (u108, ERR_ESSERE_STARE)**: la app enseña que el estándar dice *sono stanco / è malato / è triste* y marca *sto stanco* como calco (uso regional del sur). Un revisor IA opinó que *sta triste* o *sto nervoso* serían válidos para estados pasajeros; otro lo rechazó. Se dejó la clave como está. Confirmar sobre todo *stare triste* y *stare nervoso* en el habla del centro y el norte.
26. **«Quale è» frente a «qual è» (Tatoeba s_414476)**: *qual è* es la forma normal; *quale è* parece correcta pero rara. No se tocó la frase.
27. **«Costare» con avere (ficha u76)**: la ficha marca *ha costato* como error y enseña *è costato*. Un revisor dijo que *ha costato* también se acepta; se dejó la ficha porque el estándar usa essere.
28. **Erratas de Tatoeba con espacio antes de «?»** (s_14008532, s_14084234, s_14000523, s_14029956, s_14032604): no se corrigieron porque cambiar la longitud de la frase reordena las partes de las unidades u31, u38 (A1, congelado) y u86. En «ordenar palabras» el «?» queda como una pieza más.
29. **«Squadre o arti» (Leggiamo, rd_stemmi)**: para los gremios florentinos lo habitual es *arti* o *corporazioni*; *squadre* es raro. Es el texto del libro y no se cambió; al traducir se acepta también *le corporazioni o le arti*.

## Revisión de traducciones en dos pasadas de IA (2026-12-15)

Una sesión de Claude propuso otras traducciones válidas para las 4.935 oraciones de los ejercicios y marcó frases con errores; una segunda sesión independiente verificó cada propuesta. Resultado: 4.012 alternativas aceptadas (`content/alt_revisadas.json`), 49 españoles corregidos (`data/work/retrad/2026-12-15-flags.json`, aplicado con `scripts/retranslate.py`) y 26 marcas refutadas. Ningún hablante nativo lo revisó. Quedaron sin tocar las frases donde el problema está en el **italiano** de Tatoeba, porque cambiarlo rompe la atribución y, en A1, el contenido congelado:

30. **«Ti vuole» por «te quiere» (s_4204389, s_6551171, s_4816466, s_5344996)**: el italiano de Tatoeba dice *Lei ti vuole / Tom ti vuole / Noi vogliamo Tom* para «te quiere / queremos a Tom» en sentido afectivo. En italiano eso es *ti vuole bene*; *ti vuole* es «te busca, te quiere (tener)». Es justo la falsa transparencia que la app combate. **Resuelto 2026-12-16:** las cuatro frases se rechazaron (decisión del usuario: si el italiano no está bien, se botan).
31. **«Non mangia o beve» (s_10214882)**: lo normal es *non mangia né beve*. **Resuelto 2026-12-16:** rechazada.
32. **«Tu vuoi solo la potenza» (s_3847022)**: para «poder» (dominio) se dice *il potere*; *la potenza* es fuerza o potencia. **Resuelto 2026-12-16:** rechazada.
33. **«Era solo un anno fa» (s_7703578, s_7703579, s_7703580)**: dos revisores IA prefieren *è stato solo un anno fa*; la forma con *era* parece posible en registro coloquial. Sin confirmar. **Resuelto 2026-12-16:** se dejan (el italiano es posible).
34. **«Il tuo vestito piegato in forma di soffietto» (s_4347087)**: perífrasis rara; lo habitual sería *plissettato* o *plissé*. **Resuelto 2026-12-16:** rechazada.
35. **«Vorrei avere un caffè» (s_2443442)**: correcto pero poco natural; lo habitual es *vorrei un caffè*. **Resuelto 2026-12-16:** se deja (correcta).
36. **Pasado remoto en frases de nivel bajo (s_1107219, s_2728604, s_376163)**: *mangiò, chiamarono, accompagnò* son correctos, pero en el habla del centro y el norte se usaría el *passato prossimo*. Se dejaron (el español con pretérito es su traducción fiel). **Resuelto 2026-12-16:** se dejan (no se usan en unidades).

## Respuestas modelo de las preguntas por voz (2026-12-20)

177 respuestas escritas por la IA (`RESPUESTAS_HABLA` en `scripts/autorales.py`), auditadas por dos modelos de IA independientes (Opus y Fable; registro en `content/audits/2026-12-20-respuestas-habla.json`). Se corrigieron 13. Quedan estas dudas, sin confirmar por un hablante nativo:

37. **«Arrivo tardi» (iq_ht_lavoro_4)**: un auditor dijo que «llegar tarde» (con retraso respecto a una hora) es *arrivare in ritardo* y que *tardi* es calco del español; el otro la aprobó. Ambas formas parecen usarse (*arrivo tardi* = llego a una hora avanzada; *sono in ritardo* = llego después de lo acordado). Se dejó; si un nativo confirma el matiz, cambiar a *arrivo in ritardo*.
38. **«Alle otto ieri sera… con la famiglia» (iq_a2m03_1)**: un auditor propuso el orden *Ieri sera alle otto* y *con la mia famiglia*. El otro la aprobó. Se dejó: es estilo, no error.
39. **«Vai spesso al cinema?» → «Sì, una volta al mese» (iq_m06_2)**: ambos auditores la aprobaron, pero una vez al mes quizá no es «a menudo». Respuesta posible; revisar si un nativo diría *Sì* aquí.
40. **«Giocavo a calcio e uscivamo il sabato» (iq_ht_a2m02_3)**: mezcla «yo» y «nosotros» en la misma frase; ambos auditores la aprobaron (la pregunta es «¿qué hacías con tus amigos?»). Natural en el habla, pero puede confundir al aprender el imperfecto.
41. **Género del hablante**: las respuestas que concuerdan con quien habla van con barra (*cileno/a, stanco/a, stato/a*); la voz lee solo la primera forma (`forVoice` en `web/src/ui/speech.ts`). Si el usuario prefiere una sola forma, se puede fijar en ajustes.

## Auditoría de contenido A1–A2 (2026-12-22)

Dos auditores IA (Opus) independientes revisaron 697 frases y las 125 lecturas escritas por la IA (informe en `docs/auditoria-2026-12-22-contenido-a1-a2.md`). Lo que marcaron los dos se corrigió. Lo de abajo lo marcó **uno solo** y no se tocó; nada fue confirmado por un hablante nativo.

Frases:

42. **«Quanti amici stretti hai?» → «amigos de verdad» (s_4651773, u128)**: un auditor pide «amigos cercanos».
43. **«La popolazione dell'Uganda è in rapida crescita» (s_3537415, u06)**: un auditor dice que el léxico supera A1.
44. **«Loro sono andate» → «Ellas se fueron» (s_2191280, u09)**: un auditor dice que sin destino lo normal es *se ne sono andate*.
45. **«Non essendoci taxi, sono dovuto andare a piedi» (s_3557710, u116)**: gerundio causal, quizá de B1.
46. **«Perché non mi pensa più?» → «no piensa en mí más» (s_1814093, u107)**: mejor «¿Por qué ya no piensa en mí?».
47. **«Dov'è un forno?» (s_5492025, u52)**: un auditor prefiere *Dove c'è un forno?*.
48. **«Devi fare attenzione a nuotare in mare» (s_1012385, u109)**: un auditor prefiere *quando nuoti in mare*.
49. **«Questa frase non ha autori» (s_737520, u38)**: frase que habla de Tatoeba; sin sentido fuera de ahí.

Lecturas, italiano y coherencia:

50. **ls_a2hito_01, frase 12**: «È un po' caro» para 80 € por dos noches es poco creíble.
51. **ls_a2m03, frase 8**: Paolo «aspettava un taxi» y luego lleva a alguien «in macchina».
52. **ls_a2m05, frase 7**: «Il prezzo è migliore»; se propone *Costa meno di quella blu*.
53. **ls_a2m05_largo, frase 27**: «avevo poco denaro»; en conversación, *pochi soldi*.
54. **ls_a2m10_largo, frase 2**: «Anch'io non sto bene»; lo estándar es *Neanch'io sto bene*. Frase 11: «lavorerò io con i clienti»; se propone *mi occupo io dei clienti*.
55. **ls_m12_largo, frases 24 y 30**: quien da el horario no es quien lo miró; «Il dottore è molto bravo» no responde a lo anterior.
56. **rd_a2hito_avviso, frases 1 y 9**: en un aviso el horario iría en 24 h (*alle diciotto*); «chiedi in biblioteca» es raro dentro de la biblioteca.
57. **rd_a2m05_a, frases 4–8**: empieza comparando un objeto femenino y sigue con *zaino*; la frase 7 no responde a la 6; en español «mochila» pide femenino.
58. **rd_a2m07_a, frase 7 y pregunta 1**: mezcla el plan de lluvia (cine) con el de sol (bici); un distractor puede parecer correcto.
59. **rd_a2m09_entrada, frase 9**: a «Devo cambiare? Ci arrivo direttamente?» se responde «Sì…», que contesta lo contrario.
60. **rd_telefono, frase 4**: «Può chiamare domani mattina?» no dice quién llama a quién; se propone *Il dottore può richiamarmi…?*.
61. **Preguntas**: ls_m04 pregunta 0 (la respuesta se apoya en dos frases y la evidencia señala una); rd_a2m10_b pregunta 2 (no dice quién prefiere el medio de transporte).

Lecturas, español (regionalismos y concordancia):

62. **Palabras regionales en el español**: «arriendo/arrienda» (doc_a2m10_annuncio, doc_annuncio), «bótala» y «aprieta el botón» (doc_a2m08_istruzioni), «liviano» (doc_a2m05_catalogo), «bocadillo» (lf_a2_treno), «donde los abuelos» (rd_infanzia). La regla del proyecto es español neutro.
63. **Concordancia y gramática del español**: «Es mucho más barata» por un bolso (ls_a2m05_largo, frase 32); «¿Le puedo ayudar?» a una mujer (frase 0); «la tienda más conveniente» por «la más barata» (frase 29); «¿Quiénes había en el acuario?» (doc_a2m03_cronologia, pregunta 5); «algún bolso» por *qualche borsa* (ls_a2m05, frase 4); «al revés» por *capovolti* (ls_a2m08, frase 5); «Le agradecemos por la reserva» (doc_a2m09_email); minúscula tras el saludo de la carta (doc_a2m07_invito).

## Revisión simulada A1–A2 (2026-12-22)

Tres revisores IA y un verificador (`docs/revision-simulada-a1-a2-2026-12-22.md`; textos finales en `content/audits/2026-12-22-revision-simulada.json`). Nada fue confirmado por un hablante nativo.

- **Resueltas por esa revisión:** 38, 47, 57, 58 (en parte: sigue mezclando cine y bicicleta), 60 y la segunda mitad de la 54. Se retiraron 6 frases poco naturales (`content/audits/2026-12-22-revision-simulada-frases.json`).
- **«Mi sono slogata il collo mentre dormivo» (s_2457609)**: el verificador no pudo decidir si *slogarsi il collo* es natural o si lo normal es *mi è venuto il torcicollo*. Se dejó.
- **«Il mio zaino non ha nessuna tasca» (rd_a2m05_a, frase 7)**: réplica nueva, escrita para que el diálogo tenga sentido; ningún revisor la vio todavía.

## Guiones de «Con tu pareja» (2026-12-22)

- **Los 22 guiones de `web/public/content/partner_scripts.json` los escribió una IA** y ninguna persona nativa los ha revisado. La app lo dice en la pantalla. Lo más útil es que tu pareja lea las instrucciones en italiano una vez, dentro de una sesión.

## Segunda ronda de la revisión simulada (2026-12-22)

El verificador pidió un nativo real para estas; se dejaron como estaban, salvo donde se indica.

- **«Mio fratellino sta guardando la tele», sin artículo** (s_1337333): el docente la da por válida; la norma escolar pide «il mio fratellino». La app solo acepta con artículo.
- **ls_a2m05_largo, frase 9** «Io preferivo la nera. È più scura.» y **ls_a2m10_largo, frase 9** «Il medico ti visiterà bene.»: ¿suenan naturales?
- **«Gli italiani mangiano sempre degli spaghetti»** (s_2436763): ¿o «gli spaghetti»?
- **«Dovete fare attenzione a nuotare in mare»** (s_1012387): ¿o «quando nuotate»?
- **Frases nuevas escritas por la IA:** las 10 de `content/audits/2026-12-22-segunda-ronda-frases.json`.

## Respuestas equivalentes que la app acepta (2026-12-23)

Reglas escritas por una IA en `web/src/state/equivalents.ts`, sin revisión de un hablante nativo. Solo sirven para aceptar respuestas; no se enseñan. Las menos seguras:

- **«molto» = «tanto»** para «mucho» («Ho tanti libri»): ¿siempre equivalentes en una frase suelta?
- **«davanti a» = «di fronte a»** («Ti aspettano di fronte alla porta»): ¿vale para «delante de»?
- **«perché» = «come mai»** en preguntas; se excluyó «perché non…?» cuando es una propuesta.
- **«ospite» = «invitato»**, **«dipendente» = «impiegato»**, **«minestra» = «zuppa»**, **«mappa» = «cartina»**: ¿sin matiz que las separe en A1–A2?
- **«Ciao» por «Arrivederci»** cuando el español dice «Adiós» o «Hasta luego» sin usted.
- **«blu» = «azzurro»** para «azul» (bandera, flor, cuaderno, vestidos): en `content/alt_revisadas.json`.

## Sinónimos aceptados para palabras sueltas (2026-12-23, ronda 7 del loop)
Escritos por una IA, sin revisión de un hablante nativo (`web/src/state/synonyms.ts`). Solo sirven para aceptar, no se enseñan. Los menos seguros: «l'idioma» por «lingua», «il pasto» por «cibo», «il farmaco» por «medicina», «la banchina» por «binario», «l'allegria» por «gioia», «l'abitudine» por «costume».

## Barrido de la ronda 8, primera mitad (2026-12-23)
Escrito por una IA, sin revisión de un hablante nativo.
- **Textos cambiados** (`content/readings/`): «Erano come oggi?», «Di solito mi sveglio alle sei», «com'è andato il weekend a Perugia?», «Anzi, c'era un bel sole», «Hai qualche idea?», «Il gelato è buono lì», «Scrivo un appunto, così non lo dimentico», «lavoro in una libreria», «premi il tasto».
- **Otros órdenes que se aceptan en «Ordena las palabras»** (`pipeline/exercises/orders.py`): los forman reglas (tiempo, lugar, «prima di», «quando», «se», «mi piace», «come si chiama»). Los menos seguros son los que ponen la hora delante con el sujeto antes del verbo («Alle nove il museo apre») y «Il gelato le piace».
- **Alternativas nuevas** en `content/alt_revisadas.json`: «Dedico al mio popolo questa canzone», «Fa un caldo terribile stamattina», «Se esci così leggera, prenderai il raffreddore», «È d'accordo lei?».

## Frases para que cada lección practique lo que promete (2026-12-23, barrido 08)

Lista completa en `content/audits/2026-12-23-barrido-08-metas.json`: 43 frases escritas por una IA y 44 de Tatoeba que no estaban revisadas, más 169 ya validadas que ahora sirven a otra lección. Las revisó una segunda IA independiente (`otra-ia`); ningún hablante nativo. Lo que se cambió después de esa auditoría, o se agregó tarde, **no volvió a revisarse**:

- Variantes erróneas cambiadas o tardías (51): «Amo il formaggio.» (il / lo); «Vedo un topo.» (un / uno); «Sono appena tornato.» (appena / apena); «Mi sono appena alzato.» (appena / apena); «Ho appena fatto colazione.» (appena / apena); «Ho appena letto questo libro.» (appena / apena); «Non ho mai giocato a golf.» (mai / nunca); «Sei mai stato in Asia?» (mai / alguna volta); «Sei mai stato in India?» (mai / alguna volta); «Non è ancora arrivato.» (ancora / anchora); «Non sono ancora pronto.» (ancora / anchora); «Non ho ancora pranzato.» (ancora / anchora); «Torno tra un'ora.» (tra un'ora / dentro di un'ora); «Io esco fra un'ora.» (fra un'ora / dentro di un'ora); «Io esco tra dieci minuti.» (tra dieci minuti / dentro di dieci minuti); «L'ho vista una settimana fa.» (vista / viste); «L'ho incontrata un'ora fa.» (incontrata / incontrate); «L'ho sentita mentre cantava.» (sentita / sentite); «L'ho incontrata tre giorni fa.» (incontrata / incontrate); «È il tre ottobre.» (il tre ottobre / il tre de ottobre); «Vietato nuotare.» (Vietato nuotare / Vietato nuotando); «Vietato fumare.» (Vietato fumare / Vietato fumando); «Datemi le chiavi.» (Datemi / Datime); «Ci penso ogni giorno.» (Ci penso / Penso ci); «Non ci pensi troppo.» (ci pensi / pensi ci); «Mi manchi.» (Mi manchi / Mi manci); «Ti manco?» (Ti manco / Ti mancho); «Dovresti andare a scuola.» (Dovresti / Doveresti); «Dovresti mangiare più frutta.» (Dovresti / Doveresti); «Potrebbe farmi un favore?» (Potrebbe / Poterebbe); «Dovremmo essere amici.» (Dovremmo / Doveremmo); «Vorrebbe venire?» (Vorrebbe / Vorrebe); «Vorremmo un tavolo per due.» (Vorremmo / Vorrebbemo); «Vai ad aspettare in macchina.» (in macchina / in la macchina); «Voglio giocare a calcio.» (a calcio / il calcio); «Giochiamo a calcio!» (a calcio / il calcio); «Pranzo all'una.» (Pranzo / Pranzio); «Questo cappello è mio.» (cappello / cappelo); «Non mi piace questo cappello.» (cappello / cappelo); «Vorremmo il conto, per favore.» (Vorremmo / Vorrebbemo); «Vorremmo un'altra bottiglia di vino.» (Vorremmo / Vorrebbemo); «Mi sveglio presto.» (presto / temprano); «Lui si alza presto.» (presto / temprano); «Lo chiamo quando torno in ufficio.» (ufficio / uficcio); «È in ufficio.» (ufficio / uficcio); «Non è incinta.» (incinta / embarazzata); «Lei è incinta.» (incinta / embarazzata); «Lui lavora in una fabbrica.» (fabbrica / fabrica); «Mio padre lavora in una fabbrica.» (fabbrica / fabrica); «Posso prenotare un volo per Chicago?» (prenotare / reservare); «Bisogna prenotare un tavolo per sabato sera.» (prenotare / reservare).
- Frases con el español cambiado o agregadas tarde (32): «Io ho sonno!» = «¡Yo tengo sueño!»; «Ha otto anni.» = «Tiene ocho años.»; «Questa è mia sorella.» = «Esta es mi hermana.»; «La mappa è sul muro.» = «El mapa está en el muro.»; «Noi stiamo leggendo.» = «Nosotros estamos leyendo.»; «Loro stanno parlando di musica.» = «Ellos están hablando de música.»; «Loro stanno aprendo la finestra.» = «Ellos están abriendo la ventana.»; «Io esco fra un'ora.» = «Yo salgo dentro de una hora.»; «Io esco tra dieci minuti.» = «Yo salgo dentro de diez minutos.»; «L'ho incontrata un'ora fa.» = «Me encontré con ella hace una hora.»; «L'ho sentita mentre cantava.» = «La oí mientras ella cantaba.»; «L'ho incontrata tre giorni fa.» = «Me encontré con ella hace tres días.»; «Ecco la mappa che sta cercando.» = «Aquí está el mapa que está buscando.»; «Dalle questa lettera quando viene.» = «Dale esta carta cuando venga. (a ella)»; «Anche voi mi mancate!» = «¡Yo también los extraño a ustedes!»; «Io voglio della pizza!» = «¡Yo quiero pizza!»; «Ho comprato quell'auto.» = «Compré ese auto.»; «Continuate ad andare dritto.» = «Continúen yendo derecho.»; «Quando dormo, va tutto bene.» = «Cuando duermo, todo va bien.»; «Vorrei prenotare per domani sera alle sei.» = «Quisiera reservar para mañana a las seis de la tarde.»; «Amo il formaggio.» = «Amo el queso.»; «Vedo un topo.» = «Veo un ratón.»; «Non si vendono francobolli in questo negozio.» = «En esta tienda no se venden estampillas.»; «Io ci vado ogni anno.» = «Yo voy allí todos los años.»; «È per questo che siamo qui.» = «Es por eso que estamos aquí.»; «Vorrebbe venire?» = «¿Quisiera venir?»; «Sono stanche.» = «Ellas están cansadas.»; «Quando comincia lo spettacolo?» = «¿Cuándo empieza el espectáculo?»; «Ha l'influenza.» = «Tiene gripe.»; «Penso di sì.» = «Pienso que sí.»; «È uno sbaglio.» = «Es una equivocación.»; «Una volta, c'era un ponte qua.» = «Antiguamente había un puente aquí.».
- Los tachados de `manual_calques.json` marcados `misma-ia` («già non…», «mentre sono salito», «si tarda») tampoco tienen segunda revisión.

Lo menos seguro:

- **«La chiave l'ho messa in borsa»**: orden con el objeto delante; normal al hablar, pero no es el orden neutro.
- **«Qui sono straniero»** y **«Ha un'auto straniera»**: ¿naturales para «extranjero» en A2?
- **«Ho visto la prima puntata»** se tradujo con «episodio»; en algunos países se diría «capítulo».
- **«Quello zaino è mio»** y **«Quello studente è italiano»**: el español usa «ese», no «aquel».
- **Frases sueltas sin contexto** («Vacci domani», «Ti manco?», «Penso di sì»): correctas, pero se entienden mejor en un diálogo.

## Barrido de la ronda 8, tercera parte (2026-12-23)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **Alternativas nuevas** en `content/alt_revisadas.json`; las menos seguras: «Firmerò più tardi il contratto», «Io mi alzo solitamente alle otto», «Solitamente io mi alzo alle otto», «Dalle questa lettera quando verrà», «Che vedi nella foto?», «Io non sarei sorpreso di questo».
- **u107 (perché)** practica ahora «per questo» y «per + infinitivo» con cuatro frases de Tatoeba (`content/audits/2026-12-23-loop-ronda-8b-metas.json`). En el hueco de «per questo» también valen «perciò» y «quindi»: ¿siempre?
- **Se dejaron como están**: «L'ascensore ha un guasto» (¿o «è guasto»?), «Io sto venendo» (¿o «sto arrivando»?) y «hanno un senso dell'umorismo» (¿o «il senso»?).

## Ronda 10 del loop (2026-12-24)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **Diálogo «Al telefono: oggi non sto bene»** (`rd_nonstobene`, entrada del módulo 10): Pronto, Luca! Come stai? Non sto bene. Mi fa male la testa. Mi dispiace! Hai la febbre? Sì, un po'. E mi fanno male le gambe. Vai al lavoro oggi? No, resto a casa. E tu, lavori? Sì, sono infermiera e oggi lavoro in ospedale. Che tempo fa? Fa freddo e piove. Allora resto a letto con il mio gatto. Bravo! Bevi un tè caldo e dormi. Grazie, Anna. A domani!
- **Alternativas nuevas** en `content/alt_revisadas.json`; las menos seguras: «Ci vai a piedi?» para «¿Vas a pie?» y «Esco alle quattro» para «Salgo a las cuatro» (sin contexto valen «esco» y «parto»).

## Ronda 11 del loop (2026-12-24)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **Alternativas nuevas** en `content/alt_revisadas.json`: «Prima c'era un ponte qui» y «Prima qui c'era un ponte» para «Antiguamente había un puente aquí»; «C'era qualche fiore lì / qui» para «Había algunas flores…». Las menos seguras: «Nella strada c'era molta gente» y «Per la strada c'erano molte persone» (lo habitual es «per strada» o «in strada»).
- **Se quitó** la alternativa «Sarai il mio genero»: con un familiar en singular el posesivo va sin artículo («mio genero»).
- **«Banco»** se glosa ahora como «pupitre, mostrador»; el de sentarse es «panchina».

## Ronda 12 del loop (2026-12-24)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **22 alternativas nuevas** en `content/alt_revisadas.json`. Las menos seguras: «Tom ha tosse» (lo habitual es «ha la tosse»), «Digli che smettano di preoccuparsi» (para «diles», en el habla), «Questo medicamento funziona bene» (hoy se dice más «medicina» o «farmaco») y «Dove sta il forno?» (uso del sur).

## Frases de ejemplo de las tarjetas de palabras (2026-12-24)
- **114 frases escritas por la IA** (`EJEMPLOS_PALABRAS` en `scripts/autorales.py`), para palabras sin una frase corta en Tatoeba. Las revisó una segunda IA: 7 cambios, ninguno por error de italiano. Sin hablante nativo.
- Las menos seguras: «Tu credi nel fato?» (más literario que «destino»), «Ho un diploma di cuoco» (en Italia «diploma» suele ser el de secundaria) y «Vuoi una fetta di torta?» = «una rebanada de pastel» (en otros países, «un trozo»).
- Estas frases y las de Tatoeba que se agregaron no tienen audio propio: suenan con la voz del teléfono, porque el audio ya está en su tope (98 MB).

## Ronda 14 del loop (2026-12-25)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **Tres frases nuevas** con «rendersi conto», para la lección que lleva ese nombre: «Marta non si rende conto del problema.», «Vi rendete conto del pericolo?» y «Non ci siamo resi conto dell'ora.».
- **38 alternativas nuevas** en `content/alt_revisadas.json`. Las menos seguras: «Non pensi troppo a ciò» (escrito y algo formal) y «Quando mi sono reso conto che pioveva…» para «me di cuenta de que estaba lloviendo».
- **Se quitaron** tres frases de Tatoeba con «fare attenzione a nuotare» para «al nadar»: el uso es dudoso.

## Ronda 16 del loop (2026-12-25)
Escrito por una IA, sin segunda revisión ni hablante nativo.
- **Diez frases de Tatoeba** con «più… che» entran en la lección de comparar (`content/audits/2026-12-25-loop-ronda-16-frases.json`). Menos seguras: «Mi piace di più sciare che nuotare» y «Ai bambini piace più giocare che studiare» (también se oye «piace di più giocare»).
- **8 alternativas nuevas** en `content/alt_revisadas.json`. La menos segura: «Porto la biancheria in lavanderia» para «la ropa» («biancheria» es sobre todo la ropa blanca y la interior).
- **«In panificio»** se propone para «a la panadería»: correcto, aunque en muchas zonas se dice más «dal fornaio» o «in panetteria».
- **«Alla lavanderia» y «nella libreria»** se aceptan con la nota de que lo habitual es «in».

## Ronda 17 del loop (2026-12-25)
Sin hablante nativo.
- **Unas 180 frases** entran o cambian de lección para practicar las formas que las tablas enseñaban y nadie preguntaba (`content/audits/2026-12-25-loop-filas-de-tabla.json`). Son de Tatoeba, salvo 14 que escribió la IA. Una segunda IA revisó 183: descartó 1, corrigió 20 y dudó de 11. Las agregadas después (marcadas `misma-ia` en `pipeline/exercises/promised_calques.json`) no tuvieron segunda revisión.
- **Los errores típicos de esas frases** (la versión equivocada que se corrige) los propuso la IA; no están medidos en alumnos.
- **Explicaciones y equivalencias escritas por la IA:** cuándo va «fa», «da», «per», «tra» y «durante»; «è migliore» aceptado junto a «è meglio»; «qualche» + singular por «alcuni» + plural; «piani», «programmi» y «progetti» para «planes»; «merito» y «mi merito»; «come» causal corregido como «siccome»; «il caffè non è buono» y «è pessimo» para «El café está malo».
- Menos seguras: «la mia sorella maggiore» frente a «mia sorella minore» (con un adjetivo se oyen las dos), los plurales invariables «i film» e «gli sport» (la «-s» se considera error) y «essere per» como calco de «estar por».

## Ronda 18 del loop (2026-12-25)
Escrito y juzgado por una IA, sin segunda revisión ni hablante nativo.
- **El lugar del sujeto** («io», «tu», «lui»…): antes se aceptaba en cualquier sitio y «Mi io chiamo John» salía correcto. Ahora solo vale delante de su verbo o justo detrás, donde recalca («Vengo io domani»). Los que recalcan sin mucho sentido («Sono io stanco», «Mi chiamo io Laurie») se aceptan al ordenar, con un aviso y la frase guardada a la vista: no está claro cuáles diría un italiano.
- **Comparar:** «di» para comparar a uno con otro («l'olio è più leggero dell'acqua»); «che» para dos cantidades, cualidades, acciones o lugares de uno mismo. Reemplaza a «entre dos cosas va che».
- **10 alternativas nuevas** en `content/alt_revisadas.json`, casi todas con el tiempo delante («A volte correggere è più difficile che scrivere»).
- **«Tan… como»:** se aceptan por igual «come», «quanto», «così… come» y «tanto… quanto».
- **110 frases de vocabulario** (`content/audits/2026-12-25-loop-ronda-18-filas-vocab.json`): 14 las escribió la IA; las eligió y revisó una IA y las leyó otra vez la IA principal. Menos seguras: «Fa un bel tempo oggi» (real, pero lo corriente es «fa bel tempo»); «fa il sole» como error (se oye en registro informal o regional); «tanti» por «tantos», donde «molti» también sería razonable; «Per fortuna che c'è il sole».
- **«Il» delante de un verbo** se explica como el pronombre «lo», solo con una lista cerrada de formas que no son también una cosa.
- **«Haría», «podía», «era» sin sujeto:** si solo se acepta «io», la consigna lo dice. En «Tenía razón después de todo» y «La vi mientras cruzaba la calle» se aceptan las dos personas.

## Ronda 19 del loop (2026-12-25)
Escrito y juzgado por una IA, sin hablante nativo.
- **378 traducciones alternativas nuevas** en `content/alt_revisadas.json`: las propusieron tres IA que hicieron de alumno en las 124 lecciones y las leyó otra vez la IA principal, que descartó 9. Menos segura: «Ho fame, allora mangio» para «Tengo hambre, así que como» (lo normal es «quindi»).
- **«Riservare un volo»** se marca como falso amigo de «prenotare». Existe en italiano («riservare un tavolo»), pero para un viaje lo corriente es «prenotare».
- **«Mi duole la testa»** es italiano correcto, pero de textos formales: la app la marca y propone «ho mal di testa» o «mi fa male».
- **«Pellicola» por «film»** se acepta, aunque hoy se dice casi siempre «film» («pellicola» es también el rollo y el papel film).
- **«Era un incubo» por «fue una pesadilla»:** la app pide «è stato». En italiano las dos se oyen según se cuente el hecho o se describa.
- **El futuro por el presente** («Uscirò tra dieci minuti») se acepta solo si la frase dice que es después.
- **«Mi piace» = «a me piace», «niente» = «nulla», «stipendio» = «salario», «vai» = «va'»** se aceptan como iguales. La diferencia de énfasis no se explica.
- **«Haga como le digo»** es ahora el español de «Faccia come le dico» (antes «Haga lo que le digo»).
- **«Giocare al tennis» y «al baseball»** se quitaron de las respuestas válidas: lo corriente es «giocare a tennis». Se oyen en italiano regional o antiguo.
- **«Perché Lei è stanco?»** se acepta para «¿Por qué está cansado?» (puede ser usted).
- **«Per corrispondenza» por «por correo»** se acepta en «se comunican por correo».
- **«Subire»** se marca como falso amigo de «subir» cuando la frase pide «salire».
- **Sin resolver:** «Sta meglio oggi di ieri» (¿mejor «che ieri»?), «Mi manchi tanto tanto» (enfático; la app lo da como repetido), «Guardate tutti alla lavagna» como frase guardada, y «ascoltarmi» por «oírme».
- **«Che cosa porti oggi?»** por «¿qué llevas puesto hoy?»: «porti» también se entiende como «traes».
- **«Già ho finito» y «Già hai mangiato?»** se oyen en el sur o con énfasis. La app da como orden normal «ho già finito».
- **«Non ancora ho mangiato»** parece un uso regional del centro-sur; la app lo corrige.
- **«Sai questa canzone?»** (saberla de memoria) es correcto: por eso los ejercicios de «sapere/conoscere» usan personas.
- **«Sotto alla coperta», «sotto al tavolo»** se aceptan junto a «sotto la coperta», que es lo que se enseña.
- **«Alla fine del corridoio»** se acepta por «in fondo al corridoio».
- **«Mio papà» y «il mio papà», «mia mamma» y «la mia mamma»** se aceptan las cuatro. La norma escolar prefiere el artículo con papà y mamma.
- **«Pure» por «anche», «assieme» por «insieme», «aeroplano» por «aereo», «ammalato» por «malato»** se aceptan como iguales. No se explica la diferencia de uso.
- **«Terminare» por «finire» y «rapidamente» o «veloce» por «velocemente»** se aceptan; «correre veloce» es corriente, «parlare veloce» es más coloquial.
- **«È suonato il telefono»** se acepta junto a «ha suonato il telefono», que es lo que enseña la tabla de auxiliares. Treccani da «avere» para el sonido y «essere» cuando se anuncia algo; no menciona el teléfono.
- **«Prendo mezzo chilo» sin «ne»** podría oírse en una tienda. Los ejercicios de «ne» usan solo números y «molte», donde la falta sí es un error.
- **Pasado o imperfecto:** «Di solito sono andato a scuola a piedi» y «Non sono uscito perché sono stato stanco» se dan como inadecuadas. El juicio es de dos IA; no se encontró una fuente que trate frases así.

## Ronda 22 del loop (2026-12-26)
Escrito y juzgado por una IA, sin hablante nativo.
- **«Pasado o imperfecto», cinco frases escritas por la IA** (`content/audits/2026-12-26-loop-ronda-22-contenido.json`): «Dormivo quando è suonato il telefono», «Mentre cucinavo, è arrivata Anna», «Ieri ho visto un film molto bello», «Mentre tornavo a casa, ha cominciato a piovere» y «Sabato ho visto Marco al mercato».
- **«Mentre tornavo a casa, ha cominciato a piovere»:** con el tiempo se oyen «ha cominciato» y «è cominciato»; la app enseña «ha».
- **«Andrò» y «Verrò» por «voy a ir»:** se aceptan las dos; «verrò» solo encaja si se va hacia quien escucha.
- **«Le vedo tutti i sabati»** se acepta por «Le vedo ogni sabato».
- **Sin resolver:** «vorrei avere un caffè» y «l'ufficio del dottore» por «consulta».

## Ronda 23 del loop (2026-12-26)
Escrito y juzgado por una IA, sin hablante nativo.
- **«È cominciato a piovere» y «ha cominciato a piovere»:** se aceptan las dos (el revisor de la ronda consultó la voz «cominciare» de Treccani: da las dos y dice que «ha» es más frecuente). La app enseña «ha».
- **«Il dieci di novembre»:** se acepta con la nota «lo normal es sin «di»». «L'1 settembre», en cifra, se acepta; «l'uno settembre», no: se corrige con «il primo».
- **«Dì la verità», con acento:** se acepta como escritura menos usada de «di'».
- **«Quando sono stati giovani» y «è stato tardi»:** se dan como error solo si el español lleva «era» o «estaba».
- **Género abierto:** «Quando mi sono svegliata» y otras 14 frases valen en femenino y en masculino porque el español no dice quién habla.
- **Sin resolver:** «pronta» para «Estoy preparado» (el español lleva masculino); «Penso che è» en la lengua hablada.

## Pasada única del loop (2026-12-26)
Unas 2.000 respuestas nuevas aceptadas, propuestas por una IA y leídas por otras dos; ningún hablante nativo las vio.
- **«Sta» para ubicar un lugar («Il bar sta di fronte al cinema», «Roma sta in Italia»):** no se añade. Se oye en parte de Italia, pero coincide con el calco de «estar» que la app enseña a evitar.
- **«Già» detrás del participio («Hai mangiato già?»):** no se añade; la app enseña «Hai già mangiato?».
- **«Sono dovuto andare» y «ho dovuto andare»:** se aceptan las dos.
- **Género abierto, ahora como regla:** si el español no dice si quien habla es hombre o mujer, valen los dos («Sono arrivato / arrivata»). Si dice «cansado» o «solo», se pide el masculino.
- **«Vorresti…?» y «potrei…?» por «¿quieres…?» y «¿puedo…?»:** ya no se llaman error de tiempo; la nota dice que son más corteses.
- **«Sono di colore marrone»:** se acepta.
- **Sin resolver:** «Non riesco a vivere senza te» (la norma pide «senza di te»); «Gli manca talento per essere attore», sin artículo; «vado al teatro» por «voy al teatro».

## Lectura completa del 2026-12-26
Dos lectores IA por tramo leyeron todo el texto de A1 y A2; otros dos leyeron lo corregido. Ningún hablante nativo lo vio. Donde no se pusieron de acuerdo:
- **«L'orologio è sbagliato»** por «el reloj está mal»: se entiende, pero para un reloj que da mal la hora es más común «l'orologio è avanti / indietro». Se deja, sin usarla de modelo.
- **«Ho il mal di schiena»** (frase real de Tatoeba): lo habitual es sin artículo. Retirada del curso.
- **«Scia»** (estela): la i se pronuncia, como en «sciare». La lección lo anota como excepción.
- **«A me mi piace»:** antes se prohibía. Es común al hablar y se evita al escribir; la app ahora dice eso.
- **«Sono le quattro e cinquanta»** y «le cinque meno dieci»: se dan las dos por buenas.
