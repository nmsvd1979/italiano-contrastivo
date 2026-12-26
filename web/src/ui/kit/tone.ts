/** Tonos de módulo: seis que rotan (módulo 1 → tono 1, módulo 7 → tono 1 otra vez). Se usa como `data-tone`. */
export const TONE_COUNT = 6;
export const toneOf = (moduleIndex: number): string => String((((moduleIndex % TONE_COUNT) + TONE_COUNT) % TONE_COUNT) + 1);
