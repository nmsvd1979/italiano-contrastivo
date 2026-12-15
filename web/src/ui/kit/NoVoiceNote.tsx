/** Aviso cuando un audio no pudo sonar: no hay clip guardado (sin conexión o aún no descargado) ni voz italiana en el teléfono. */
export function NoVoiceNote({ children }: { children?: React.ReactNode }) {
  return (
    <p role="alert" className="alert">
      No sonó el audio: falta el clip (¿sin conexión?) y este teléfono no tiene voz italiana. Puedes bajar el audio en Ajustes con internet.
      {children && <> {children}</>}
    </p>
  );
}
