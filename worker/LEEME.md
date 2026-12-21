# Corrección con IA en la app: cómo activarla (una sola vez, unos 10 minutos)

## Qué es y por qué
La app es una página pública: no puede guardar una llave de IA sin que cualquiera la vea. Por eso hay un pequeño programa intermediario (este Worker) que vive en **tu** cuenta gratuita de Cloudflare. La app le manda tu frase, él le pregunta a un modelo de IA de Cloudflare (Qwen 3.8 27B, elegido midiendo cuatro modelos) y devuelve la corrección.

- **Costo:** cero. El plan gratuito da una cuota diaria; cuántas correcciones caben con este modelo no está medido (el modelo anterior, Llama 3.3, se calculaba en unas 130 al día, sin verificar). Al agotarla, la IA deja de responder hasta el día siguiente (00:00 UTC, las 21:00 o 22:00 en Chile). **No cobra nada**.
- **Privacidad:** Cloudflare declara que no usa lo que se envía a Workers AI para entrenar modelos. Solo se envía la frase o el texto que pides corregir.
- **Quién puede usarlo:** solo la app publicada (o tu Mac). Desde el 2026-12-19 la corrección no pide clave, para que funcione sin configurar nada; alguien que imite a la app podría gastar tu cuota gratuita del día (no hay cobro, y hay un límite de 20 consultas por minuto). La transcripción de voz sí exige tu clave, que inventas tú y no está en el código público.
- **Límite honesto:** es una IA, no un nativo. Puede equivocarse, y nadie midió todavía qué tan bien corrige italiano (ver «Medir la calidad» abajo).

## Pasos
Se hacen en la Terminal del Mac, dentro de la carpeta del proyecto. Necesitas conexión.

1. **Crea la cuenta** en https://dash.cloudflare.com/sign-up con tu correo y confirma el correo que te llega. Elige el plan gratuito (Free). Si te pide tarjeta, detente y avísame.
2. **Entra a la carpeta del intermediario:**
   ```
   cd ~/Desktop/Claude/italiano-contrastivo/worker
   ```
3. **Conecta la Terminal con tu cuenta** (se abre el navegador para que aceptes):
   ```
   npx wrangler login
   ```
   La primera vez pregunta si instalar «wrangler» (la herramienta oficial de Cloudflare): responde que sí.
4. **Inventa tu clave** (una cadena larga al azar) y guárdala como secreto del Worker:
   ```
   openssl rand -hex 24
   ```
   Copia lo que sale. Luego:
   ```
   npx wrangler secret put APP_TOKEN
   ```
   Pega la clave cuando la pida. (Si pregunta si crear el Worker, responde que sí.)
5. **Publica el intermediario:**
   ```
   npx wrangler deploy
   ```
   Al final muestra una dirección como `https://italiano-corrector.TU-NOMBRE.workers.dev`. Cópiala.
6. **En la app** no hay que hacer nada: la dirección ya está en el código (`DEFAULT_AI_URL` en `web/src/state/ai.ts`; cámbiala si tu Worker tiene otra). Solo para transcribir tu voz: Progreso → Ajustes → «Corrección con IA», pega la dirección y la clave, y toca «Probar conexión».

Guarda la clave en tus notas: si cambias de teléfono, la vuelves a pegar en Ajustes.

## Qué hace la IA en la app
- **Escribe en italiano:** si tu respuesta no coincide con la guardada, puedes tocar «Preguntar a la IA si mi versión vale». Si la IA dice que es correcta, cuenta como acierto (en las pruebas usa el mismo comodín que «Mi versión también es correcta»).
- **Mi propio texto / Salida de los módulos:** «Corregir con IA» marca hasta 3 errores. Primero te muestra **dónde** están, con una pista, para que intentes corregirlos tú; después puedes ver la solución y guardar las correcciones para el repaso.

## Medir la calidad (recomendado, una vez)
Con el Worker publicado, en la carpeta del proyecto:
```
AI_URL="https://italiano-corrector.TU-NOMBRE.workers.dev" AI_TOKEN="tu clave" python3 evaluacion/evalua_worker.py
```
Prueba la IA con frases cuya respuesta conocemos (traducciones correctas revisadas y frases con un error a propósito) y dice cuántas acierta. Consume parte de la cuota del día.

## Si algo falla
- «clave incorrecta»: la clave de Ajustes no es la misma que guardaste en el paso 4. Repite el paso 4 y vuelve a pegarla.
- «origen no permitido»: abriste la app desde otra dirección. La permitida está en `wrangler.toml` (`ALLOWED_ORIGINS`).
- «cuota»: se acabó la cuota gratuita del día; vuelve mañana.
- Cambiar de modelo: edita `MODEL` en `wrangler.toml` y repite el paso 5.

## Proveedor externo rápido (opcional, desde 2026-12-20)

El modelo gratuito de Cloudflare tarda 12–14 s y se le escapan errores. El Worker puede usar otro proveedor con el formato
«chat/completions» (Groq, Gemini, OpenRouter, DeepSeek…) y deja Cloudflare como respaldo si ese falla o tarda.

1. Crea la cuenta gratuita en el proveedor y genera una clave (API key). No la pegues en ningún archivo ni en el chat.
2. En la terminal, dentro de `worker/`:
   ```
   npx wrangler secret put LLM_KEY
   ```
   Pega la clave cuando la pida (no se ve en pantalla).
3. En `wrangler.toml`, bajo `[vars]`, van la dirección y el modelo (no son secretos):
   ```
   LLM_URL = "https://api.groq.com/openai/v1"
   LLM_MODEL = "nombre-del-modelo"
   ```
4. Publica: `npx wrangler deploy`. Comprueba con `/ping`: debe decir el modelo nuevo.

Para volver a Cloudflare solo, borra `LLM_URL` de `wrangler.toml` y publica otra vez.
