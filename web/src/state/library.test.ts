import { describe, expect, it } from "vitest";
describe("Biblioteca: primero lo que explica en español (4.9)", () => {
  it("a igual costo y tipo, español antes que inglés", async () => {
    const { pick } = await import("./library");
    const r = (id: string, lang: string) => ({ id, title: id, url: "x", kind: "curso", levels: ["A1"], lang, cost: "gratis", strand: "foco", note: "", task: "", verified: "", warning: "" });
    expect(pick([r("b", "en"), r("a", "es")] as never, "A1").map((x) => x.id)).toEqual(["a", "b"]);
    expect(pick([r("a", "en"), r("b", "es")] as never, "A1").map((x) => x.id)).toEqual(["b", "a"]);
  });
});
