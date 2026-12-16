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
