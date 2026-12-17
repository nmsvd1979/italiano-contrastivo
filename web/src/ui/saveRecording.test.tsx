import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SaveRecording } from "./SaveRecording";

afterEach(cleanup);
describe("guardar la grabación (3.14)", () => {
  it("ofrece descargar el audio con la fecha y el nombre de la tarea", () => {
    render(<SaveRecording url="blob:x" mime="audio/mp4" label="Presentarte en clase" />);
    const a = screen.getByText("Guardar mi grabación") as HTMLAnchorElement;
    expect(a.getAttribute("href")).toBe("blob:x");
    expect(a.getAttribute("download")).toMatch(/^italiano-\d{4}-\d{2}-\d{2}-presentarte-en-clase\.m4a$/);
  });
  it("las tildes no rompen el nombre del archivo", () => {
    render(<SaveRecording url="blob:y" label="Presentación rápida" />);
    expect((screen.getByText("Guardar mi grabación") as HTMLAnchorElement).getAttribute("download")).toMatch(/-presentacion-rapida\.m4a$/);
  });
});
