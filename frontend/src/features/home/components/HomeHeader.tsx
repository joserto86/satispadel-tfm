import {
  Bell,
  ChevronRight,
  Menu,
  Moon,
  Sun,
} from 'lucide-react'

interface HomeHeaderProps {
  activeTab: string
  playerName?: string
  playerInitials: string
  isDarkMode: boolean
  onToggleTheme: () => void
  onOpenMenu: () => void
  onOpenProfile: () => void
}

export default function HomeHeader({
  activeTab,
  playerName,
  playerInitials,
  isDarkMode,
  onToggleTheme,
  onOpenMenu,
  onOpenProfile,
}: HomeHeaderProps) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onOpenMenu} aria-label="Abrir menú">
        <Menu size={22} />
      </button>
      <div className="breadcrumb">
        <span>Club Satispadel</span>
        <ChevronRight size={15} />
        <strong>{activeTab}</strong>
      </div>
      <div className="top-actions">
        <button className="icon-button" aria-label="Cambiar tema" onClick={onToggleTheme}>
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="notification-button" aria-label="Notificaciones">
          <Bell size={19} />
        </button>
        <button
          className="avatar avatar-purple top-avatar"
          aria-label="Abrir mi perfil"
          title={playerName}
          onClick={onOpenProfile}
        >
          {playerInitials}
        </button>
      </div>
    </header>
  )
}
