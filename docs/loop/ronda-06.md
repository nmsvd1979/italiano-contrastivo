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
