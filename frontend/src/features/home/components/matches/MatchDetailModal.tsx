import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { Match } from '../../../../infraestructure/matches/matches-definitions'
import type { Player } from '../../../../infraestructure/player/player-definitions'
import { matchStatusLabels, matchStatusTones } from './match-status'

interface MatchDetailModalProps {
  match: Match
  player: Player | null
  isOperating: boolean
  error: string | null
  onJoin: (matchId: string) => void
  onLeave: (matchId: string) => void
  onClose: () => void
}

export default function MatchDetailModal({
  match,
  player,
  isOperating,
  error,
  onJoin,
  onLeave,
  onClose,
}: MatchDetailModalProps) {
  const isJoined =
    player !== null &&
    match.players.some(({ id }) => id === player.id)
  const canJoin =
    match.status === 'OPEN' &&
    match.players.length < 4 &&
    !isJoined
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const matchDate = new Date(match.dateTime)
  const localizedDate = matchDate.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const activeElement = document.activeElement
    const previouslyFocusedElement =
      activeElement instanceof HTMLElement ? activeElement : null
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key === 'Tab') {
        const focusableElements =
          dialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        if (!focusableElements?.length) {
          event.preventDefault()
          return
        }

        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }

    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocusedElement?.focus()
    }
  }, [])

  return (
    <div className="match-modal-backdrop" role="presentation">
      <section
        ref={dialogRef}
        className="match-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-detail-title"
      >
        <div className="match-detail-heading">
          <div>
            <p className="eyebrow">DETALLE DEL PARTIDO</p>
            <h2 id="match-detail-title">Detalle del partido</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Cerrar detalle"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="match-detail-summary">
          <strong>
            {new Date(match.dateTime).toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </strong>
          <span>{localizedDate}</span>
          <span className={`status status-${matchStatusTones[match.status]}`}>
            {matchStatusLabels[match.status]}
          </span>
          <span>{match.place ?? 'Pendiente de asignar'}</span>
          <span>{match.players.length}/4 jugadores</span>
        </div>

        <p>Duración estimada: 90 minutos</p>
        <ul className="match-detail-players" aria-label="Jugadores del partido">
          {match.players.map((matchPlayer) => {
            const isCurrentPlayer = matchPlayer.id === player?.id
            const confirmationStatus = matchPlayer.confirmation;

            return (
              <li key={matchPlayer.id}>
                <span style={{ fontSize: isCurrentPlayer ? '14px' : '12px', fontWeight: isCurrentPlayer ? 'bold' : 'normal' }}>{matchPlayer.name}</span>
                {/* {isCurrentPlayer && <span>Tu plaza</span>} */}
                {confirmationStatus === 'CONFIRMED' && <span>Confirmado</span>}
                {confirmationStatus === 'DECLINED' && <span>Rechazado</span>}
              </li>
            )
          })}
          {Array.from({ length: Math.max(0, 4 - match.players.length) }, (_, index) => (
            <li key={`open-slot-${index}`}>Plaza disponible</li>
          ))}
        </ul>

        {error && <p role="alert">{error}</p>}

        <div className="match-detail-actions">
          {canJoin && (
            <button
              className="btn-success"
              type="button"
              onClick={() => onJoin(match.id)}
              disabled={isOperating}
            >
              {isOperating ? 'Apuntándose...' : 'Apuntarme al partido'}
            </button>
          )}
          {isJoined && match.status === 'OPEN' && (
            <button
              className="btn-cancel"
              type="button"
              onClick={() => onLeave(match.id)}
              disabled={isOperating}
            >
              {isOperating ? 'Desinscribiéndose...' : 'Desinscribirme'}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
