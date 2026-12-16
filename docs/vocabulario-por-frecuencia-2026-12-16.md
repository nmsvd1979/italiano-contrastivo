# Vocabulario por frecuencia: cuánto cubre la app (2026-12-16)

**Pregunta:** el «to be» dice que el vocabulario está armado por tema y no por frecuencia. ¿Cuántas de las palabras más comunes del italiano ya ve el estudiante?

**Método:** lista de frecuencia de `wordfreq` (italiano, 4.000 más frecuentes, de ≥3 letras: 3.839 palabras) contra (a) las palabras que aparecen en alguna frase publicada (5.611) o lectura (150) y (b) el vocabulario enseñado explícitamente (`vocab_a1`, `vocab_a2` y los lexemas). Comparación por forma escrita, sin lematizar.

| Palabras más frecuentes | Aparecen en alguna frase o lectura | Enseñadas en listas | Ni vistas ni enseñadas |
|---|---|---|---|
| 300 | 95 % | 30 % | 16 |
| 500 | 88 % | 31 % | 58 |
| 1.000 | 77 % | 24 % | 224 |
| 2.000 | 63 % | 20 % | 717 |

**Cómo leerlo**
- «Enseñadas» es una cifra engañosa: las listas de vocabulario son de temas (comida, casa…) y no incluyen palabras funcionales (*che, di, non*), que sí se ven en las frases. La cifra que importa es «aparecen en frases».
- Lo que falta en el top 1.000 es sobre todo vocabulario formal y periodístico (*politica, situazione, periodo, sociale, sviluppo, ministro, tuttavia, inoltre, oltre*). Es de B1, no de A1 ni A2. `wordfreq` mide texto de internet, no de aula: sesga a política y noticias y trae basura (*the, and, ecc*, palabrotas) y formas sueltas (*aver, far, perchè*).
- Conclusión: A1 y A2 no tienen un hueco de frecuencia que justifique rehacer el vocabulario. La lista sirve como **objetivo de B1** y para elegir las lecturas.

**Límites:** sin lematizar (un verbo conjugado cuenta como otra palabra, lo que subestima la cobertura); la lista de `wordfreq` no es la del vocabulario de base oficial (NVdB), cuya licencia no se confirmó; no se midió si el estudiante *conoce* la palabra, solo si la ve.

La lista de faltantes del top 1.000 se puede regenerar con el código de este análisis (está en el historial de la sesión; no se guardó como script porque no hay decisión de usarlo).
