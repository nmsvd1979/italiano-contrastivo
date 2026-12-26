/** Las letras que enseña cada lección de ortografía. */
export const LETTERS: [code: string, letters: RegExp][] = [
  ["ERR_GN_Z_SPELLING", /gn|z+/g], ["ERR_C_G_PALATAL", /[cg]h?(?=[eiè])/g], ["ERR_SC_PALATAL", /sch?(?=[eiè])/g], ["ERR_GLI_PALATAL", /gli/g],
  ["ERR_CONSONANTE_DOPPIA", /([bcdfglmnpqrstvz])\1/g], ["ERR_ACCENT_TRANSFER", /([bcdfglmnpqrstvz])\1|[àèéìòù]$/g],
];
