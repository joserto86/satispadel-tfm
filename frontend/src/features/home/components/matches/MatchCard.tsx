import { Clock3, ChevronRight, MapPin } from 'lucide-react'

function PlayerSlots({ names, tone }: { names: { initial: string; nickname?: string; name: string }[]; tone: string }) {
  return (
    <div className="flex items-center gap-5" aria-label={`${names.length} de 4 jugadores`}>
      {names.map(({ initial, nickname, name }, index) => (
        <div className="flex flex-col items-center" key={`${name}-${index}`}>
          <span key={`${name}-${index}-dot`} className={`player-dot player-${tone} z-${10 - index}`}>
            {initial}
          </span>
          <span key={`${name}-${index}-label`} style={{ fontSize: '11px' }}>{nickname ?? name}</span>
        </div>
      ))}
      {Array.from({ length: 4 - names.length }).map((_, index) => (
        <div className="flex flex-col items-center">
          <span key={`empty-${index}`} className="player-dot player-empty">+</span>
          <span style={{ fontSize: '11px', visibility: 'hidden'}}>&nbsp;</span>
        </div>
      ))}
    </div>
  )
}

interface MatchCardProps {
  time: string
  dateLabel?: string
  statusLabel: string
  statusTone: string
  place?: string | null
  playerNames: { initial: string; nickname?: string; name: string }[]
  playerCountLabel: string
  showPlace?: boolean
  actionLabel?: string
  onAction?: () => void
  disabled?: boolean
  playerDetail?: React.ReactNode
  children?: React.ReactNode
  onLeave?: (matchId: string) => void
  onConfirm?: (matchId: string) => void
  onDecline?: (matchId: string) => void
  matchId?: string
}

export default function MatchCard({
  time,
  dateLabel,
  statusLabel,
  statusTone,
  place,
  playerNames,
  playerCountLabel,
  showPlace = true,
  actionLabel,
  onAction,
  disabled,
  playerDetail,
  children,
  onLeave,
  onConfirm,
  onDecline,
  matchId,
}: MatchCardProps) {
  return (
    <article className="match-card">
      <div className="match-top">
        <span className="match-time">
          <Clock3 size={16} />
          {dateLabel && <span>{dateLabel}</span>}
          {time}
        </span>
        <span className={`status status-${statusTone}`}>{statusLabel}</span>
      </div>
      <div className="match-place" style={{ visibility: showPlace  && place !== undefined ? 'visible' : 'hidden' }}>
          <MapPin size={15} />
          <span>{place ?? 'Pendiente de asignar'}</span>
      </div>
      <div className="match-players">
        <PlayerSlots names={playerNames} tone={statusTone} />
        <span>{playerCountLabel}</span>
      </div>
      {playerDetail}
      <div className="match-divider" />
      <div className="match-card-actions">
        {actionLabel && onAction && (
          <button
            className="btn-info"
            type="button"
            disabled={disabled}
            onClick={onAction}
          >
            {actionLabel}<ChevronRight size={16} />
          </button>
        )}
        <div className="match-card-actions-right">
        {onLeave && matchId && (
          <button
            className="btn-cancel"
            type="button"
            disabled={disabled}
            onClick={() => void onLeave(matchId)}
          >
            {disabled ? 'Desinscribiéndose...' : 'Desinscribirme'}
          </button>
        )}
        {onConfirm && matchId && (
          <button
            className="btn-success"
            type="button"
            disabled={disabled}
            onClick={() => void onConfirm(matchId)}
          >
            {disabled ? 'Confirmando...' : 'Confirmar'}
          </button>
        )}
        {onDecline && matchId && (
          <button
            className="btn-cancel"
            type="button"
            disabled={disabled}
            onClick={() => void onDecline(matchId)}
          >
            {disabled ? 'Rechazando...' : 'Rechazar'}
          </button>
          )}
        </div>
        {children}
      </div>
    </article>
  )
}
