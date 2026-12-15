import { describe, expect, it } from "vitest";
import { resultTitle } from "./resultTitle";

describe("resultTitle", () => {
  it.each([[8, 8, true, "¡Listo!"], [6, 8, false, "Casi"], [5, 8, false, "Casi"], [4, 8, false, "Todavía no"], [0, 8, false, "Todavía no"], [0, 0, false, "Todavía no"]] as const)(
    "%i de %i → %s", (c, t, p, title) => expect(resultTitle(c, t, p, "¡Listo!")).toBe(title));
});
