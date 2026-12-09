import { Scale, Activity, Brain, Wallet, Compass, User, Clapperboard } from 'lucide-react'

const ICONOS = {
  'Jurídico': Scale,
  'Cuerpo': Activity,
  'Mente': Brain,
  'Finanzas': Wallet,
  'Proyecto de vida': Compass,
  'Yo': User,
}

export default function IconoCategoria({ categoria, ...props }) {
  const Icono = ICONOS[categoria] ?? Clapperboard
  return <Icono {...props} />
}