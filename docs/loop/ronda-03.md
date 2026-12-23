# Ronda 3 (2026-12-23): que la prueba mida la lección y el dictado no apruebe el error

## Qué se construyó
- **Prueba de vocabulario:** una frase por palabra distinta más hasta 4 palabras sueltas. La de saludos pide ahora 12 cosas y 12 palabras distintas (antes, 6 frases con «grazie» y «scusi»).
- **El punto es por lo que la lección enseña:** si esa forma está bien y la frase está casi entera, cuenta, y se muestra lo que cambia. No vale en el Cierre ni en el hito.
- **Al reprobar:** la práctica empieza por lo fallado y la segunda prueba usa otras frases.
- **Dictado:** una letra que cambia la gramática (dormido / dormito, scusa / scusi, di / da) ya no se perdona.
- **Pistas:** nombran el error en -ado / -ido, participios irregulares y «a la» por «alla».
- **«Ahora tú»:** la app avisa sola, sin IA, de tú y usted mezclados, «buonanotte» al saludar, participios, «me» por «mi» y «accanto di».
- **Italiano correcto:** la IA opina antes de decir «todavía no» y también al ordenar (4 s como mucho). Sin causa segura, la app dice «la frase guardada dice…» y no «no va aquí».
- **Palabras no vistas** con su significado en todos los ejercicios de la práctica.
- **«Hoy»:** conserva a la vista lo terminado hoy; ni repaso ni refuerzo el primer día.
- **Contenido:** 22 frases de saludos escritas por la IA, 13 retiradas, 6 consignas precisadas, 3 glosas de reflexivos y tarjetas de u37, u58 y u92.

Otro auditor de IA revisó 23 frases (después se retiró una): ningún error de italiano y 11 consignas o respuestas por precisar, ya aplicadas. No es un hablante nativo.

## Comprobado
Python 1751 (1 omitida), app 2636 (1 omitida), raíz 29, Worker 27, tipos y compilación (15,88 MB de 16). Vistos en pantalla a 375 px, solo en claro: el aviso de «Ahora tú», la prueba de saludos y «Hoy».

## Sin comprobar
iPhone, audios nuevos (sin escuchar), un hablante nativo. La segunda prueba tras reprobar, el orden con IA y el dictado se comprobaron con pruebas automáticas o tipos, no recorriéndolos en pantalla. El Worker cambiado en la ronda 2 sigue sin desplegar.
