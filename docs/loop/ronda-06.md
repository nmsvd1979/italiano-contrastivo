# Ronda 6 (2026-12-23): lo que vale, lo que no y lo que no se sabe

## Qué se construyó
- **«Ustedes = voi»:** si la consigna lo aclara, la forma de «loro» deja de aceptarse, y la IA recibe esa aclaración.
- **La forma evaluada, en todas las frases:** 76 frases de prueba no la tenían anotada y cualquier diferencia contaba como fallo. Ahora sale del mismo generador que hace los huecos (`scripts/formas_prueba.py`). Quedan fuera las de «a» personal, donde la palabra también está en la frase equivocada.
- **Sin respuesta de la IA:** si la forma de la lección está y la app no reconoce ningún error, no dice «todavía no»: muestra la diferencia y decide quien escribe.
- **La respuesta enseñada:** en un error se muestra la guardada, salvo que otra aceptada se parezca de verdad a la tuya.
- **La IA y «buon giorno»:** se le envía ya junto, y se descartan las correcciones que solo cambian eso.
- **Pistas:** si lo escrito ya cumple la pista, dice dónde está la diferencia. La pista se desplaza a la vista.

## Sin comprobar
iPhone (sobre todo la pista con el teclado abierto), audio, hablante nativo. El Worker cambiado sigue sin desplegar. Peso: 15,93 MB de 16.

## Medición (tres lectores simulados, sin saber qué cambió)
| Medida | Principiante | Profesor | Diseñador |
|---|---|---|---|
| Graves | 2 | 1 | 0 |
| Importantes | 1 | 4 | 1 |
| Notas | A1=0, A2=3, A3≈18 (todos 503 de la IA), B1=2, B2=2, B4=3, E1=4, E2=2 | B1=1, B4=3; B3 4,6 (mín. 4), C1 4,4 (mín. 4), C2 4,6 (mín. 4) | A1=0, A2=2, A3=3; F1–F5 = 4, F6 = 3; F7 = 0 zonas |

- **Graves:** la IA aprobó «ciao» con usted y quedó guardado; «felicitazioni» tachada; «a fianco di» dada por error con una razón falsa.
- **Importantes:** calcos evidentes sin reconocer («hasta», «me vado», «no ho»); la prueba no cumplía lo que prometía; «no es así» cuando la IA no respondía; «tra loro» rechazada; un orden imposible se podía dar por bueno.

La ronda no quedó limpia. En esta medición la IA externa falló casi siempre: lo medido es sobre todo la app sola. Informes: `ronda-06-principiante.md`, `ronda-06-profesor.md`, `ronda-06-disenador.md`. Lo que se hizo: `ronda-07.md`.
