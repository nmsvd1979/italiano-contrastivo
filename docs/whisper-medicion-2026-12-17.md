# Whisper: criterios fijados ANTES de medir (2026-12-17)

Tarea 3.11 del plan de mejoras. El usuario aceptó (2026-12-17) que su voz salga del teléfono hacia su Worker de Cloudflare para
transcribirla, **si antes se mide que entiende bien el italiano**. Este documento fija los umbrales antes de ver un solo resultado.

## Qué se mide
Modelo: `@cf/openai/whisper-large-v3-turbo` de Workers AI (la documentación de Cloudflare dice «zero data retention»), con
`language: "it"`. Se mide por la API de Workers AI de la misma cuenta que usa el Worker.

1. **Voz humana:** las grabaciones de Tatoeba (NM1, CC BY 4.0) que ya usa la app.
2. **Voz sintética:** 60 clips Piper de la app, elegidos al azar con semilla fija.
3. **Frases con un error a propósito:** 30 frases con el error típico del hispanohablante (de `web/src/writing/calque-pairs.json`),
   sintetizadas con Piper. Sirven para saber si Whisper **conserva** el error o lo «corrige» al transcribir.

Medida: tasa de error por palabra (WER) entre lo transcrito y el texto, sin mayúsculas, puntuación ni apóstrofos distintos.

## Umbrales (escritos antes de medir)
- **Entiende bien el italiano** si, en voz humana y en voz sintética por separado: WER mediano ≤ 10 % **y** al menos el 85 % de
  las frases con WER ≤ 20 %.
- **Sirve para señalar errores** si conserva la palabra errónea en al menos 21 de las 30 frases con error (70 %).

## Qué se decide con el resultado
- Si no entiende bien: Whisper **no se activa**. La app sigue con el dictado del teclado del iPhone.
- Si entiende bien pero no conserva los errores: se activa **solo para mostrar el texto** de lo que dijiste; la app no lo usa para
  decir si hay un error.
- Si cumple los dos: se activa, y el detector de errores de escritura puede mirar el texto transcrito.
- En todos los casos que se active, el texto de privacidad de la app («el audio no sale de tu teléfono») se cambia **antes**.

## Resultado
(se completa al medir; ver más abajo)
