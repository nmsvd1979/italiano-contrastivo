import { beforeEach } from "vitest";

// La voz automática de la hoja de corrección arranca con un temporizador y toca audio; en las pruebas empieza apagada
// (la prueba de la voz automática la enciende a propósito).
beforeEach(() => { try { localStorage.setItem("italiano-contrastivo.readaloud", "0"); } catch { /* sin almacenamiento */ } });
