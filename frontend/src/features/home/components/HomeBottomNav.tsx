import { Home, Trophy, UserRound } from 'lucide-react'

const navigationItems = [
  { label: 'Inicio', Icon: Home },
  { label: 'Mis partidos', Icon: Trophy },
  { label: 'Mi perfil', Icon: UserRound },
]

interface HomeBottomNavProps {
  activeTab: string
  onSelectTab: (tab: string) => void
}

export default function HomeBottomNav({
  activeTab,
  onSelectTab,
}: HomeBottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Navegación móvil">
      {navigationItems.map(({ label, Icon }) => (
        <button
          key={label}
          className={activeTab === label ? 'bottom-item active' : 'bottom-item'}
          onClick={() => onSelectTab(label)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
