/**
 * «Guardar mi grabación»: descarga el audio al teléfono (Archivos / Descargas) con la fecha en el nombre. Solo si lo tocas: así puedes
 * comparar tu primera grabación con la de dentro de un mes (diagnóstico 2026-12-17, G-5; tarea 3.14). No sale a ningún servidor.
 */
export function SaveRecording({ url, mime, label }: { url: string; mime?: string; label: string }) {
  const ext = (mime ?? "").includes("webm") ? "webm" : (mime ?? "").includes("ogg") ? "ogg" : "m4a";
  const day = new Date().toISOString().slice(0, 10);
  const name = `italiano-${day}-${label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}.${ext}`;
  return <p><a className="button" href={url} download={name}>Guardar mi grabación</a> <small>Se guarda en tu teléfono, con la fecha en el nombre.</small></p>;
}
