import {
  ChevronRight,
  CircleHelp,
  Home,
  Menu,
  Settings,
  Trophy,
  UserRound,
} from 'lucide-react'

const navigationItems = [
  { label: 'Inicio', Icon: Home },
  { label: 'Mis partidos', Icon: Trophy },
  { label: 'Mi perfil', Icon: UserRound },
]

interface HomeSidebarProps {
  isOpen: boolean
  activeTab: string
  playerName?: string
  playerInitials: string
  memberSince?: number
  onSelectTab: (tab: string) => void
}

export default function HomeSidebar({
  isOpen,
  activeTab,
  playerName,
  playerInitials,
  memberSince,
  onSelectTab,
}: HomeSidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <img src="/satispadel-icon.svg" alt="Satispadel" />
        <span>satispadel</span>
      </div>
      <div className="club-switcher">
        <span className="club-mark">SP</span>
        <div><strong>Club Satispadel</strong><small>Club activo</small></div>
        <ChevronRight size={16} />
      </div>
      <nav className="desktop-nav" aria-label="Navegación principal">
        {navigationItems.map(({ label, Icon }) => (
          <button
            key={label}
            className={activeTab === label ? 'nav-item active' : 'nav-item'}
            onClick={() => onSelectTab(label)}
          >
            <Icon size={19} /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item"><Settings size={19} /><span>Configuración</span></button>
        <button className="nav-item"><CircleHelp size={19} /><span>Ayuda</span></button>
        <div className="side-user">
          <span className="avatar avatar-purple">{playerInitials}</span>
          <div>
            <strong>{playerName}</strong>
            <small>{memberSince ? `Socio desde ${memberSince}` : ''}</small>
          </div>
          <Menu size={17} />
        </div>
      </div>
    </aside>
  )
}
