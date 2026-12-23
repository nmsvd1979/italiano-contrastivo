/** Lleva a la vista un aviso recién aparecido: con el teclado abierto, la pista quedaba tapada por «Comprobar» (docs/loop/ronda-05-disenador.md). */
export const reveal = (el: HTMLElement | null): void => { el?.scrollIntoView?.({ block: "nearest" }); };
