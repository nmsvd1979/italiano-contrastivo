/** «-are» no se parte tras el guion al llegar al borde: es justo lo que se enseña. U+2060 une sin verse. */
export const keepEndings = (t: string): string => t.replace(/(^|[^\p{L}\p{N}])-(?=\p{L})/gu, "$1-\u2060");
