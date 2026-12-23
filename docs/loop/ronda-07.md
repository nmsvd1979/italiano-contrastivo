# Ronda 7 (2026-12-23): la app sabe más sin la IA, y reconoce cuándo no sabe

## Qué se construyó
- **Errores que la app ya nombra sola:** palabras del español («hasta»), «no» por «non», «me vado / mi vado», formas de verbo que no existen («stano»), «largo» por «lungo», «a la» por «alla», «ciao» con usted. En los errores de forma y en «ciao» con usted, la IA no puede aprobarlos, ni ahora ni por haberlo hecho antes.
- **Para no llamar «española» a una palabra italiana:** la lista se contrastó con el diccionario Morph-it!; 281 palabras existen en los dos idiomas y de ellas no se afirma nada (`tests/py/test_palabras_espanolas.py`).
- **Más respuestas correctas:** sinónimos en palabras sueltas (`web/src/state/synonyms.ts`), «a fianco di», «al mio fianco», «si fa la barba», «qual è il suo nome», «come va».
- **Cuando la app no sabe, lo dice:** si no reconoce ningún error y la IA no contesta, muestra «Tu versión es distinta» y deja decidir, en vez de «todavía no» o «no es así».
- **Orden imposible:** «Lui ha mi aiutato» ya no se puede dar por bueno (`web/src/state/order.ts`).
- **Español de tres frases** precisado («en medio de ellos», «al lado de su tío») y la glosa de «chiama», que decía «se llama».
- **Diseño:** señal de que la hoja de corrección sigue, aviso de la IA discreto, etiquetas de la Ruta separadas, «-ado» sin partir, botones del final de la Entrada separados.

## Sin comprobar
iPhone, audio y hablante nativo. Los sinónimos y equivalencias los escribió una IA (dudas en `docs/dudas-italiano.md`). El Worker cambiado sigue sin desplegar. Peso: 15,94 MB de 16.

## Medición (con el recorrido antiguo)
| Lector | Graves | Importantes | Menores |
|---|---|---|---|
| Diseñador | 0 | 0 | 6 |
| Principiante | 0 | 2 | 12 |
| Profesor | 0 | 3 | 9 |

No sale limpia: 5 importantes. Informes en `ronda-07-disenador.md`, `ronda-07-principiante.md` y `ronda-07-profesor.md`. La IA externa respondió 503 en casi todas las consultas.
