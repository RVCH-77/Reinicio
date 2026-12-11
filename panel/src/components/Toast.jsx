import { CheckCircle2, AlertCircle } from "lucide-react";

export default function Toast({ aviso }) {
  if (!aviso) return null;
  const Icono = aviso.tipo === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      className={"toast" + (aviso.tipo === "error" ? " toast--error" : "")}
      role="status"
    >
      <Icono size={18} /> {aviso.texto}
    </div>
  );
}
