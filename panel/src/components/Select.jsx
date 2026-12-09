import { ChevronDown } from 'lucide-react'

export default function Select({ value, onChange, children, ...props }) {
  return (
    <div className="select">
      <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
        {children}
      </select>
      <ChevronDown size={16} className="select__flecha" aria-hidden="true" />
    </div>
  )
}
