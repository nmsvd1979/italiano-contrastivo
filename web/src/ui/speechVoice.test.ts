import { describe, expect, it } from "vitest";
import { forVoice } from "./speech";

describe("forVoice", () => {
  it("dice solo la primera forma de una barra de género", () => {
    expect(forVoice("Sono cileno/a.")).toBe("Sono cileno.");
    expect(forVoice("Non sono mai stato/a in Italia.")).toBe("Non sono mai stato in Italia.");
    expect(forVoice("Sono felice/i")).toBe("Sono felice");
  });
  it("no toca otras barras", () => {
    expect(forVoice("100 km/h, il/la, e/o")).toBe("100 km/h, il/la, e/o");
  });
});
