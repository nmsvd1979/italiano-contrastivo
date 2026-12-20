import { beforeEach } from "vitest";

// La voz automática de la hoja de corrección arranca con un temporizador y toca audio; en las pruebas empieza apagada
// (la prueba de la voz automática la enciende a propósito).
beforeEach(() => { try { localStorage.setItem("italiano-contrastivo.readaloud", "0"); localStorage.setItem("italiano-contrastivo.intro.off", "1"); localStorage.setItem("italiano-contrastivo.ai.off", "1"); } catch { /* sin almacenamiento */ } });

// La IA viene encendida sin configurar; en las pruebas empieza apagada para no llamar a la red (saveAi la enciende).

// jsdom no reproduce audio: sin esto cada reproducción automática imprime «Not implemented».
if (typeof HTMLMediaElement !== "undefined") {
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  HTMLMediaElement.prototype.pause = () => undefined;
}
