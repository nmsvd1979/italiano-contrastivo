# Ronda 7 · Informe del diseñador

**Quién lo escribe:** una IA con el papel de diseñador de interfaces móviles. No es una persona ni un usuario real.
**Cómo:** 375 × 812, 2026-12-23, `http://localhost:4323/`, claro y oscuro, unos 10 minutos de recorrido. Capturas en `docs/loop/capturas/ronda-07/disenador/`. Solo leí la vara y la cabecera del navegador.
**Modo de prueba:** los ejercicios, la explicación, la tarjeta de palabra y el fin de lección se vieron en modo de prueba (su franja superior quita unos 82 px y no se cuenta). Hoy, Ruta, módulo 1, Entrada, Progreso y Práctica extra se vieron también en modo normal.

## Medidas

| Medida | Valor | Razón |
|---|---|---|
| A1 · Impiden avanzar | **0** | Se completó la prueba de una lección tres veces (7/8, 8/8 y 3/8) sin atascos. |
| A2 · No impiden avanzar | **1** | La última línea del panel de respuesta queda desvanecida (hallazgo 1). |
| A3 · Errores de consola | **1** | Un 503 de un recurso al pedir la revisión de la IA; el panel ya mostraba la explicación propia. |
| F1 · Jerarquía | **4** | Un botón principal fijo por pantalla y un paso marcado. Resta: el módulo es largo y la Ruta mezcla avisos «próximamente» con módulos. |
| F2 · Tipografía y espacio | **4** | Serif para el italiano y sans para el español, tamaños claros. Resta: líneas muy juntas en algunas uniones y espacio sobrante bajo el plan. |
| F3 · Color e identidad | **4** | Terracota = español, verde = italiano, ámbar = lo que cambia; se mantiene en regla, ejercicio, error y fin. |
| F4 · Respuesta y movimiento | **4** | Pista antes de la respuesta, diferencia marcada, causa concreta, cierre con frases que ya puedes decir. Juzgado en capturas fijas: el movimiento no se vio. |
| F5 · Acabado | **4** | Modo oscuro cuidado y estados vacíos con texto. Resta: el desvanecido y los detalles de abajo. |
| F6 · Novedad | **3** | La pareja español/italiano es propia; Hoy, Progreso y Práctica extra siguen siendo tarjetas con botones. |
| F7 · Toque < 44 px | **0** | El control visible más pequeño medido es de 44 px de lado; las fichas de ordenar miden 46 de alto. Hay dos campos de 1 × 1 en la Entrada que son internos: lo que se toca son las píldoras, de unos 44 px de alto. |
| F7 · Contraste insuficiente | **1** | El desvanecido del hallazgo 1. |

Contrastes medidos sobre la captura (mínimo 4,5): secundario en tarjeta clara 6,2; etiqueta de nivel 5,6; «voz sintética» sobre verde 5,1; botón inactivo 5,0; texto de ayuda del campo 4,5; verde de la tabla 6,3; tachado 7,4; secundario en oscuro 7,7. La ficha ya usada al ordenar da 1,4, pero está desactivada y su palabra se lee arriba: no se cuenta.

## Graves
Ninguno.

## Importantes
Ninguno.

## Menores

1. **Panel de respuesta: la última línea se desvanece aunque se necesite leer.**
   - Se ve: el degradado sobre «Continuar» cae encima del texto. En la pregunta de la Entrada apaga «Ahí está la respuesta: De usted (Lei)»; en el dictado, «Este ejercicio volverá al final…»; tras acertar con pista, «La nota cuenta tu primer intento». En los aciertos simples apaga el borde inferior de «Escuchar» y «Lento».
   - Medida: dentro de la misma línea el contraste baja de 9,7 a 2,2 en claro y de 10,4 a 3,1 en oscuro; en el acierto con pista va de 4,4 a 1,9.
   - Importa: es justo la frase que explica. Es menor porque todavía se puede leer.
   - Propuesta: dejar debajo del contenido un espacio igual al alto del degradado, o mostrarlo solo si queda texto por desplazar.
   - Capturas: `09-entrada-error-claro`, `09-entrada-error-oscuro`, `09-dictado-pista-oscuro`, `08-acierto-segundo`, `08-acierto-opcion`.

2. **Emparejar: la ficha equivocada no se marca.**
   - Se ve: al fallar, la ficha tocada queda igual y el aviso sale debajo de las diez fichas. En modo de prueba el aviso se corta en el borde; sin la franja debería caber (es un cálculo, no lo vi).
   - Importa: la mirada está en la ficha, no al pie.
   - Propuesta: borde y ✕ rojos en la ficha tocada durante un segundo, además del aviso.
   - Capturas: `05e-emparejar-mal`, `05e-emparejar-mal-oscuro`.

3. **Hoy: «Tu semana» no coincide con «Tu plan de hoy» el primer día.**
   - Se ve: el plan dice «Entrada» y «Escucha»; debajo, «Miércoles, hoy: Video y lección».
   - Importa: dos versiones del mismo día en una pantalla.
   - Propuesta: que la línea de hoy repita los pasos del plan.
   - Captura: `01f-hoy-abajo-oscuro`.

4. **Dos cosas distintas se llaman «Práctica».**
   - Se ve: dentro de «Regla», los ejercicios se titulan «Práctica: 6 de 6» y al terminar se lee «En la práctica la usas con más frases».
   - Importa: parece que la práctica ya se hizo.
   - Propuesta: titular esos seis «Prueba la regla: 1 de 6».
   - Capturas: `07-ej1`, `10-fin-practica`.

5. **Respuesta sin nada en común: todo queda en ámbar.**
   - Se ve: con «Non lo so», las seis palabras de la frase correcta salen marcadas.
   - Importa: si todo está marcado, la marca no señala nada. En el dictado, además, «No coincide con lo que se dijo» repite lo que ya dice «Tu error».
   - Propuesta: sin marcas cuando no coincide ninguna palabra, y una sola explicación.
   - Capturas: `09-prueba3-oscuro`, `09-dictado-pista-oscuro`.

6. **Ruta: tres avisos «(próximamente)» entre el examen de A1 y A2.**
   - Se ve: tres filas de cuatro o cinco líneas que no se pueden tocar.
   - Importa: alargan la lista y hacen parecer incompleto el nivel.
   - Propuesta: juntarlas en una fila plegada, «Temas sin lección propia (3)».
   - Captura: `02-ruta-claro-c`.

## Qué está bien
- La diferencia «Dijiste / Se dice» con la palabra marcada y la causa concreta («terminaste en -ado, como en español»).
- La pista y el segundo intento antes de dar la respuesta, en hueco y en escribir.
- «Lo de la lección está bien»: reconoce una respuesta distinta sin llamarla error.
- El fin de lección muestra tres frases que ya puedes decir, el avance del módulo y un siguiente paso claro. El suspenso («Todavía no») muestra qué falló y la regla.
- La lección se retoma donde quedó y lo avisa.
- El modo oscuro conserva los significados de los colores.

## Descartado al comprobarlo
- «En curso» en módulos sin empezar y todas las listas de Progreso abiertas: solo pasa en modo de prueba.
- Pestaña «Hoy» sin resaltar: solo al escribir la dirección `#/hoy`; la pestaña y el enlace «‹ Hoy» llevan a `#/` y sí se resalta.

## Qué no pude comprobar
- Movimiento, transiciones, vibración y sonido: solo hay capturas fijas y no escuché ningún audio.
- El teclado del iPhone abierto, que tapa parte de la pantalla, ni las zonas seguras de un iPhone real.
- Si el panel se puede desplazar cuando el texto no cabe.
- Qué queda en pantalla cuando la IA no responde: vi «La IA está revisando tu frase…» menos de un segundo después de contestar, no el final.
- El final del paso «Práctica» (15 ejercicios): llegué al 6.
- Error y acierto de cada tipo en ambos temas: hueco y ordenar, solo en claro; el error de dictado, solo en oscuro.
- La corrección del italiano: no es mi papel ni soy nativo.
