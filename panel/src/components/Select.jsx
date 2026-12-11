import { ChevronDown } from "lucide-react";

// <select> nativo (accesible y funciona bien en celular) con estilo oscuro
export default function Select({ value, onChange, children, ...props }) {
  return (
    <div className="select">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown size={16} className="select__flecha" aria-hidden="true" />
    </div>
  );
}
