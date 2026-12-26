import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Identifica la versión publicada (visible en Ajustes) para saber qué app se está viendo.
const BUILD_ID = (process.env.GITHUB_SHA ?? "local").slice(0, 7);
const BUILD_DATE = new Date().toISOString().slice(0, 10);

/** Quita espacios y saltos de línea de los JSON publicados (≈1,7 MB menos en el teléfono); los de `public/` siguen legibles. Va antes de VitePWA, que calcula las huellas. */
const compactJson = () => {
  let outDir = "";
  return {
    name: "compact-json",
    apply: "build" as const,
    configResolved(c: { root: string; build: { outDir: string } }) { outDir = resolve(c.root, c.build.outDir); },
    writeBundle() {
      for (const dir of ["content", "audio"]) for (const f of readdirSync(join(outDir, dir)).filter((x) => x.endsWith(".json"))) {
        const path = join(outDir, dir, f);
        // Los campos que valen lo mismo en todos los ejercicios no viajan (≈1 MB): los repone withDefaults() al cargar.
        const same = /^(?:items_.*|reading_items)\.json$/.test(f) ? (k: string, v: unknown) => ((k === "requires_server" && v === false) || (k === "review_status" && v === "validated") ? undefined : v)
          // La huella y la licencia de cada audio (≈0,8 MB) son para la autoría; en la app las atribuciones están en «Acerca de» y en ATTRIBUZIONI.
          : dir === "audio" && f === "index.json" ? (k: string, v: unknown) => (k === "sha1" || k === "license" ? undefined : v) : undefined;
        writeFileSync(path, JSON.stringify(JSON.parse(readFileSync(path, "utf8")), same));
      }
    },
  };
};

export default defineConfig({
  base: "./",
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID), __BUILD_DATE__: JSON.stringify(BUILD_DATE) },
  plugins: [
    react(),
    compactJson(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["apple-touch-icon.png"],
      manifest: {
        name: "Italiano contrastivo",
        short_name: "Italiano",
        lang: "es",
        display: "standalone",
        start_url: "./",
        scope: "./",
        background_color: "#fbfaf7",
        theme_color: "#f4f1e8",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      // El precache es solo la app y el contenido (liviano: se instala rápido y no se aborta). El audio va aparte, a la caché
      // `audio-v1`: se guarda al escucharlo y se puede bajar entero desde Ajustes.
      workbox: {
        globPatterns: ["**/*.{js,css,html,json,md,png,svg,woff2,txt}"],
        // Los ejercicios van en un archivo por nivel (`items_A1.json`…): cada uno debe quedar bajo este tope (check-precache avisa al llegar al 85 %).
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Las atribuciones de Tatoeba (≈0,7 MB y crecen con cada nivel) están en la app y en el sitio; no hacen falta para trabajar sin conexión.
        globIgnores: ["**/ATTRIBUZIONI-*.md"],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.endsWith(".mp3"),
          handler: "CacheFirst",
          options: { cacheName: "audio-v1", rangeRequests: true, cacheableResponse: { statuses: [200] } },
        }],
      },
    }),
  ],
  server: { fs: { allow: [".."] } },
  // 20 s por prueba: con el equipo cargado, las que montan pantallas enteras pasaban de los 5 s por defecto y fallaban sin motivo.
  test: { environment: "jsdom", setupFiles: ["src/test/setup.ts"], include: ["src/**/*.test.{ts,tsx}"], testTimeout: 20_000 },
});
