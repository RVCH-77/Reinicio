import { Clapperboard } from 'lucide-react'

export default function TileVacio({ area, texto = 'Próximamente' }) {
  return (
    <div className="tile tile--vacio" style={{ gridArea: area }}>
      <Clapperboard size={28} strokeWidth={1.5} aria-hidden="true" />
      <span>{texto}</span>
    </div>
  )
}
