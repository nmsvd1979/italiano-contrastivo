import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { applyTheme, loadTheme } from "./state/theme";
import { unlockAudio } from "./ui/speech";

applyTheme(loadTheme());   // antes de pintar: sin parpadeo del modo del teléfono

document.addEventListener("pointerdown", unlockAudio, { once: true, capture: true });   // el primer toque desbloquea el audio de iOS para todo lo que suene después

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
