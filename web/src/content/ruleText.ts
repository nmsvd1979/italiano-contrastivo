/** Las reglas marcan lo que está mal con un asterisco, como en los libros de gramática («no *secondo io»): nadie lo explicaba. Se muestra entre comillas. */
export const ruleText = (t: string): string =>
  t.replace(/\*(?=«)/g, "").replace(/\*([^*«».,;:()→/]+?)(?=\s*(?:[.,;:()→/]|$)|\s+(?:ni|o|y)\s+\*)/gmu, "«$1»");
