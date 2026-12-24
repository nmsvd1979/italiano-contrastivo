import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack, Course, Resource } from "../content/load";
import { EXTERNA_KEY } from "../state/dayplan";
import { localDate, memoryStore } from "../state/store";
import { RealScreen } from "./RealScreen";

afterEach(cleanup);
const library = JSON.parse(readFileSync("public/content/library.json", "utf8")) as Resource[];
const course = JSON.parse(readFileSync("public/content/course.json", "utf8")) as Course;
const pack = { library, course } as unknown as ContentPack;

describe("Italiano real", () => {
  it("muestra el recurso de hoy con qué hacer y el enlace", async () => {
    render(<RealScreen pack={pack} store={memoryStore()} />);
    await waitFor(() => expect(screen.getByText("Qué hacer:")).toBeTruthy());
    expect(screen.getByText("Abrir el recurso ↗").closest("a")?.getAttribute("target")).toBe("_blank");
  });
  it("registrar los minutos marca la fila de hoy como hecha y suma a «Entender»", async () => {
    const store = memoryStore();
    render(<RealScreen pack={pack} store={store} />);
    await waitFor(() => expect(screen.getByText("Qué hacer:")).toBeTruthy());
    fireEvent.click(screen.getByText("20 min"));
    fireEvent.click(screen.getByText(/Ya lo hice · registrar 20 min/));
    expect(await screen.findByText("Registrado")).toBeTruthy();
    await waitFor(async () => {
      const day = await store.getDay(localDate(new Date()));
      expect(day.stepsDone).toContain(EXTERNA_KEY);
      expect(day.seconds?.entrada).toBe(20 * 60);
    });
  });
});
