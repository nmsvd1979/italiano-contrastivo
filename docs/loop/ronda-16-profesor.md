# Ronda 16 · Lector «profesor»

**Quién mira:** una IA con el papel de profesor de italiano para hispanohablantes. No soy hablante nativo ni un alumno real, y esto no equivale a una revisión de un nativo.

**Lecciones sorteadas:** u46, u47, u48, u01, u49, u117, u89, u11.

**Cómo se hizo:** app compilada en `http://localhost:4317/`, modo de prueba, 375 × 812, perfil vacío propio. En cada lección pasé por palabras (u01 no tiene ese paso), ejemplos, regla, las 6 preguntas de la regla, práctica, «Ahora tú» y prueba. Escribí más de 300 respuestas: correctas, otras traducciones correctas y errores típicos. Los graves e importantes se repitieron; los de u47 y u48 marcados abajo, también con un segundo perfil vacío.

## Cuentas

| Gravedad | Cantidad |
|---|---|
| Graves | 1 |
| Importantes | 5 |
| Menores | 16 |

## Medidas

| Medida | Valor |
|---|---|
| B1 · Pide algo no enseñado ni glosado | 5 consignas (u48: 1, u46: 1, u49: 3; las de u49 no bajan la nota) |
| B2 · No se sabe qué se pide o qué corregir | 3 momentos (I3 y los dos casos del menor 13) |
| B3 · Claridad de la explicación | promedio 4,3; la más baja, 4 |
| B4 · Errores de italiano o de traducción | 3, todos en mensajes de corrección (G1, I2 y menor 6); ninguno claro en las frases guardadas que vi |
| C1 · Produce sin copiar | promedio 4,1; la más baja, 3 (u11) |
| C2 · Orden de entender a usar | promedio 4,4; la más baja, 3 (u48) |

| Lección | B3 | C1 | C2 | Nota breve |
|---|---|---|---|---|
| u46 frutas y condimentos | 4 | 4 | 5 | Buen aviso de género (il sale, il miele). Falla con «la papa» |
| u47 tiendas | 4 | 4 | 4 | Regla corta y útil, pero la corrección la contradice |
| u48 higiene | 4 | 4 | 3 | Pide «stare per» sin enseñarlo y el gerundio una lección antes de su tema |
| u01 posesivos | 5 | 5 | 5 | La mejor corregida: detecta la falta y el exceso de artículo |
| u49 objetos | 4 | 4 | 4 | «carta / lettera» muy bien explicado |
| u117 «se» y no «si» | 5 | 5 | 5 | Detecta siempre «si» por «se» y acepta muchas traducciones |
| u89 meglio / migliore | 4 | 4 | 5 | Detecta bien «più bene» y «migliore» con verbo |
| u11 comparativos | 4 | 3 | 4 | Enseña «di» y «che», pero solo hace usar «di» |

## Grave

### G1 · u46: la app corrige «la papa» como «il papa»
- **Dónde:** «Ahora tú». Consigna: «¿Qué le pones a la ensalada? Nombra una verdura y dos condimentos.»
- **Escribí:** `Nell'insalata metto la papa, il sale e l'aceto.`
- **La app dijo:** «Escribiste «la papa»: se dice «il papa». «papa» es masculino singular.» En esa pantalla no aparece «patata».
- **Si se obedece:** `Nell'insalata metto il papa, il sale e l'aceto.` recibe «La app no vio ninguno de los errores que conoce».
- **También en la prueba:** consigna «la papa», escribí `la papa`. Muestra «Se dice: la patata», pero explica «Concordancia: «papa» es masculino: «il papa», no «la papa»».
- **Por qué es grave:** enseña algo falso. «Il papa» es el Papa, no la verdura. «Papa» es la palabra que usa la propia app en español, así que es un error esperable.
- **Confirmado:** cuatro veces en «Ahora tú» (tres frases distintas) y una en la prueba. Con «le papas» sí responde bien: «es español. En italiano es «patate»».
- **Propuesta:** tratar «la papa / una papa» como palabra del español: «En italiano la papa es «la patata»; «il papa» es el Papa». Buscar otras palabras españolas que existen en italiano con otro género o sentido.
- Captura: `capturas/ronda-16/profesor/u46-dilo-la-papa.png`

## Importantes

### I1 · u48: marca mal «fare la doccia», que es lo que enseña la regla
- **Regla:** «Ducharse se dice «fare la doccia».»
- **Consigna (práctica):** «Escribe en italiano: Estoy por ducharme.»
- **Escribí:** `Sto per fare la doccia.` y, en otro intento, `Sto per farmi la doccia.`
- **La app dijo:** ✕ «Tu versión es distinta. Guardada: Sto per fare una doccia.» El ejercicio vuelve al final.
- **Por qué importa:** quien aplica la regla al pie de la letra ve una cruz. Puede pulsar «Mi versión también es correcta», pero un principiante no tiene cómo saberlo. Además, «stare per» no se enseña en la lección ni trae ayuda.
- **Confirmado:** las dos frases, en dos perfiles.
- **Propuesta:** aceptar «la doccia» y «una doccia» en todas las frases de la lección; dar «sto per = estoy por» como ayuda o cambiar la frase.

### I2 · u47: propone «in panaderia» e «in carniceria» como italiano
- **Consigna («Ahora tú»):** «Necesitas carne y un pastel: di a qué dos tiendas vas.»
- **Escribí:** `Vado a la panaderia e a la carniceria.`
- **La app dijo:** «Escribiste «a la panaderia»: se dice «in panaderia»» y «Escribiste «a la carniceria»: se dice «in carniceria»».
- **Por qué importa:** esas palabras no existen en italiano y son justo las que enseña la lección. Si se corrige la frase, el segundo aviso sí dice «panificio» y «macelleria»; quien pasa directo a la prueba se queda con lo falso.
- **Confirmado:** tres veces.
- **Propuesta:** revisar primero si la palabra es española y dar una sola corrección: «in macelleria».
- Captura: `capturas/ronda-16/profesor/u47-dilo-in-panaderia.png`

### I3 · u47: la pista de «la panadería» lleva al error que la regla prohíbe
- **Consigna (preguntas de la regla):** «¿Cómo se dice en italiano? la panadería»
- **Escribí:** `la panaderia`
- **La app dijo:** «Todavía no. Pista: «la __________».»
- **Seguí la pista con la palabra de la lección:** `la panificio` → ✕ «delante de «panificio» va «il», no «la»».
- **Por qué importa:** la lección enseña «il panificio» y pone «La panificio» en «No digas». La pista parece salir de «la panetteria», una variante que la app acepta pero que la lección no enseña.
- **Confirmado:** la pista, tres veces en dos perfiles; el segundo paso, una vez.
- **Propuesta:** construir la pista siempre con la respuesta de la lección: «il _________».

### I4 · u11: enseña «più… che», pero nunca lo hace usar
- **Regla:** tres de sus siete filas son de «che»: «Ho più libri che riviste», «È più facile leggere che scrivere», «Piove più qui che a Roma».
- **Ejercicios:** en todas las comparaciones con «più» o «meno» que vi (más de 30 frases distintas entre preguntas, práctica y dos versiones de la prueba), la respuesta es siempre «di». Se aprueba escribiendo «di» sin pensar.
- **El error contrario no se avisa:** en «Ahora tú» escribí `Leggo più libri di riviste.` y `Mia sorella è più simpatica di bella.` → «La app no vio ninguno de los errores que conoce».
- **Confirmado:** `più libri di riviste`, dos veces. No vi otra lección dedicada a esto en el módulo «Comparar y comprar».
- **Propuesta:** añadir al menos cuatro ejercicios con «che», uno en la prueba, y mezclarlos con «di»; avisar «più + nombre + di + nombre» sin artículo.

### I5 · u47: dice «la forma de la lección la usaste bien» cuando es lo que falló
- **Regla:** con las tiendas, ««en» o «a» se dice «in»: in libreria».
- **Práctica, «Llevo la ropa a la lavandería.»:** escribí `Porto i vestiti alla lavanderia.` → ✕ «La forma de la lección la usaste bien. Cambia otra parte». Lo único distinto es «alla» por «in».
- **Prueba, «Está comprando libros en la librería.»:** escribí `Sta comprando libri nella libreria.` → ✓ «Lo de la lección está bien».
- **Por qué importa:** «alla» y «nella» pueden ser correctos si se habla de una tienda concreta, así que aceptarlos es razonable. Lo que confunde es felicitar por el punto que no se aplicó. Tampoco es coherente: `Nella macelleria compro la carne.` recibe una pista que marca «Nella», y `a la macelleria` sí se corrige a «in macelleria».
- **Además:** una frase guardada usa «nella pasticceria» («Qualcuno mi ha rubato l'ombrello nella pasticceria») sin explicar por qué ahí no va «in».
- **Confirmado:** cada frase, dos veces; la primera, en dos perfiles.
- **Propuesta:** aceptar con una nota: «Se entiende; lo habitual es «in lavanderia»». Contar «in» como parte de lo que mide la lección.

## Menores

1. **Orden de la frase.** `Compro la carne in macelleria.` (u47) y `Parla se vuoi parlare.` (u117) reciben ✕ «Tu versión es distinta», aunque son correctas. Se pueden dar por buenas con el botón.
2. **u48, «el cepillo de dientes»:** `lo spazzolino da denti`, el nombre completo, recibe ✕ y en la prueba gasta el comodín.
3. **u47, «Llevo la ropa a la lavandería.»:** `Porto la biancheria in lavanderia.` recibe ✕ sin botón para darla por buena; con `i panni` sí aparece.
4. **u46, «Ponle encima un poco de sal.»:** pide «Mettici», con un «ci» que la lección no enseña ni glosa. `Metti un po' di sale sopra.` recibe ✕ con botón.
5. **Ortografía desigual.** Pasan con aviso `la fragolla`, `la mattita`, `il gioccatolo` y `la gioielería`; no pasan `il teléfono`, `la cartolería` ni `la duccia`.
6. **u11:** ante `È più forte di ella` dice ««ella» no es italiano». Sí existe, como sujeto de uso literario; lo correcto es que tras «di» va «lei».
7. **u89:** ante `Mia madre è migliore` explica «con un verbo va «meglio»». Es inexacto («questo vino è migliore» es correcto) y no menciona la causa: aquí va «sta», no «è».
8. **Errores claros no reconocidos.** `Se voi parlare, parla` (por «vuoi») y `Quel è il mio dizionario` (por «quello») reciben «la app no sabe» o «puede ser otra forma», con botón para darlos por buenos.
9. **u48, «Ahora tú»:** no avisa `lo spazzola` ni `la spazzolino`, el par central de la lección, pero sí `la dentifricio` y `la sapone`. En u46 tampoco avisa `il lattuga`.
10. **u117:** `Se volete, torno qui.` cuenta como acierto, pero dice que «tiene un error». El presente con valor de futuro es normal en italiano.
11. **u49, «la hoja (de papel)»:** ante `la foglia` solo dice «Terminación». Falta decir que «foglia» es la hoja de un árbol.
12. **u11:** presenta «Anna è alta che me» y «comodo che quello» como «error típico de hispanohablantes». No lo parece: el español dice «tan alta como yo».
13. **u46, avisos sin causa.** `Il platano è dolce` recibe «con «banana» va «la»» sin decir que falla «platano»; `Una banana è giallo` recibe solo el hueco, sin nombrar la concordancia.
14. **u49 (lección 13), prueba:** pide «voglio», «c'è» y «mi piace» sin ayuda, aunque sus lecciones vienen en los módulos 6, 7 y 8. No bloquea: `Quiero un telefono nuovo` cuenta como acierto con aviso. No comprobé si aparecen antes en algún texto.
15. **u49:** «Estoy buscando mi celular» se ordena con «telefono», cuando la lección separa «telefono» y «cellulare».
16. **u46, «Ahora tú»:** ante `el olio` propone «il»; solo en la segunda pasada llega a «l'olio».

## Lo que funciona bien
- **El error de cada lección casi siempre se detecta y se explica con su causa:** «la sale», «la miele», «il spazzolino», «mio libro», «la mia madre», «una carta importante», «si vuoi», «più bene», «più alto che me».
- **Acepta muchas traducciones distintas de la guardada.** En u117 aprobé la prueba 8 de 8 sin escribir ninguna frase igual a la guardada.
- **Nombra alternativas válidas:** «la panetteria», «il telefonino», «tua mamma», «questo bel quadro».
- **La prueba separa lo de la lección del resto de la frase**, y eso evita castigar lo que aún no se enseñó.
- **«Ahora tú» pide producir en una situación** antes de la prueba en las ocho lecciones.

## Límites
- **IA, no nativo ni alumno real.** Los juicios de italiano son míos y conviene contrastar los dudosos (I5 y menores 1, 6, 7 y 10).
- **Audio no escuchado.** No juzgo voces ni dictados; leí solo su texto.
- **IA externa sin respuesta (503).** El navegador de prueba no tiene internet. Con la IA activa, varios «Tu versión es distinta» podrían resolverse solos. No lo cuento como hallazgo.
- **Recorrido asistido.** Usé un programa que escribía mis respuestas y, en una primera pasada, respuestas sin sentido para ver todas las consignas. Por eso no evalúo tiempos ni cansancio.
- **No vi todas las frases.** Práctica y prueba cambian de contenido al repetirlas; vi al menos dos versiones de cada prueba, salvo en u01, donde siempre salieron las mismas ocho frases. Puede haber más.
- **B1 con reserva.** No recorrí las lecciones anteriores a cada una, así que algo que cuento como no enseñado pudo aparecer antes.
- **No probado:** iPhone, modo oscuro ni voz del micrófono.
