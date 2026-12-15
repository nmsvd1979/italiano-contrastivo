# Nivel CEFR por vocabulario: medición (2026-12-15)

Pregunta de la auditoría: ¿el nivel de cada frase debería tener en cuenta el vocabulario, además de la longitud y la gramática?

## Qué hace hoy el estimador
`pipeline/cefr.py` ya mira el vocabulario: sube un nivel si el percentil 90 de la frecuencia (Zipf, `wordfreq`) de sus sustantivos, verbos, adjetivos y adverbios queda bajo 3,5 (`pipeline/rules/cefr.yaml`, `rarity`). Como exige que casi todas las palabras sean raras, en la práctica casi nunca se activa.

## Medición
`scripts/rareza_vocabulario.py` toma las 4.900 frases publicadas, quita las palabras del vocabulario enseñado (`vocab_a1.yaml`, `vocab_a2.yaml`) y mira la palabra más rara de cada frase.

| Nivel | Frases | Más rara con Zipf < 3,0 | < 3,5 | < 4,0 |
|---|---|---|---|---|
| A1 | 2.640 | 55 (2,1 %) | 154 (5,8 %) | 403 (15,3 %) |
| A2 | 1.677 | 41 (2,4 %) | 115 (6,9 %) | 291 (17,4 %) |

Revisadas a mano las de Zipf < 3,0: la mayoría son formas conjugadas o con pronombre pegado que el lematizador no reconoce (finiscilo, giocherete, lavatevi, sieda), no palabras difíciles. Palabras de verdad raras para el nivel: unas 20 en A1 (tafani, occitano, precotto, mammifero, beduini, mungendo, fannullone, appuntito, sbocciano…) y unas 17 en A2 (piranha, fenicotteri, telegrafo, casseruola, tifone, slogata, sbarbato, biro…). Son cerca del 1 % de las frases.

## Decisión
No se cambia el estimador. Una regla más estricta marcaría sobre todo falsos positivos, y cualquier cambio de nivel reordena la selección de frases de A1, que está congelado (`tests/py/test_a1_congelado.py`). El problema real (~1 %) es pequeño; si molesta en la práctica, se pueden retirar esas frases de A2 una por una.
