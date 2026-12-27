import { useState } from 'react'
import type { Match } from '../../../../infraestructure/matches/matches-definitions'
import type { Player } from '../../../../infraestructure/player/player-definitions'
import MatchCard from '../matches/MatchCard'
import { matchStatusLabels, matchStatusTones } from '../matches/match-status'

interface MyMatchesProps {
  player: Player | null
  myMatches: Match[]
  isMyMatchesLoading: boolean
  myMatchesError: string | null
  onRetryMyMatches: () => void
  onLeaveMatch?: (matchId: string) => void
  onConfirmMatch?: (matchId: string) => void
  onDeclineMatch?: (matchId: string) => void
  onViewMatch?: (match: Match) => void
}

function getPlayerConfirmation(match: Match, playerId: string): 'PENDING' | 'CONFIRMED' | 'DECLINED' | null {
  return match.players.find(({ id }) => id === playerId)?.confirmation ?? null
}

function isConfirmationPending(confirmation: 'PENDING' | 'CONFIRMED' | 'DECLINED' | null): boolean {
  return confirmation === null || confirmation === 'PENDING'
}

export default function MyMatches({
  player,
  myMatches,
  isMyMatchesLoading,
  myMatchesError,
  onRetryMyMatches,
  onLeaveMatch,
  onConfirmMatch,
  onDeclineMatch,
  onViewMatch,
}: MyMatchesProps) {
  const [operatingMatchId, setOperatingMatchId] = useState<string | null>(null)
  const [operationError, setOperationError] = useState<string | null>(null)

  const now = new Date()

  const enrolledMatches = myMatches
    .filter((match) => new Date(match.dateTime).getTime() >= now.getTime())
    .filter((match) =>
      player !== null && match.players.some(({ id }) => id === player.id)
    )
    .sort(
      (left, right) =>
        new Date(left.dateTime).getTime() - new Date(right.dateTime).getTime()
    )

  async function handleLeaveMatch(matchId: string): Promise<void> {
    setOperatingMatchId(matchId)
    setOperationError(null)

    try {
      await onLeaveMatch?.(matchId)
    } catch (error: unknown) {
      console.error('Match leave failed:', error)
      setOperationError('No se pudo desinscribir del partido.')
    } finally {
      setOperatingMatchId(null)
    }
  }

  async function handleConfirmMatch(matchId: string): Promise<void> {
    setOperatingMatchId(matchId)
    setOperationError(null)

    try {
      await onConfirmMatch?.(matchId)
    } catch (error: unknown) {
      console.error('Match confirm failed:', error)
      setOperationError('No se pudo confirmar el partido.')
    } finally {
      setOperatingMatchId(null)
    }
  }

  async function handleDeclineMatch(matchId: string): Promise<void> {
    setOperatingMatchId(matchId)
    setOperationError(null)

    try {
      await onDeclineMatch?.(matchId)
    } catch (error: unknown) {
      console.error('Match decline failed:', error)
      setOperationError('No se pudo rechazar el partido.')
    } finally {
      setOperatingMatchId(null)
    }
  }

  function formatMatchDate(dateTime: string): string {
    return new Date(dateTime).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    })
  }

  function formatMatchTime(dateTime: string): string {
    return new Date(dateTime).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="content">
    <section className="my-matches">
      <div className="section-heading" style={{ marginTop: 0 }}>
        <h2>Mis partidos</h2>
      </div>

      {isMyMatchesLoading && <p role="status">Cargando mis partidos...</p>}

      {!isMyMatchesLoading && myMatchesError && (
        <p role="alert">
          {myMatchesError}{' '}
          <button type="button" onClick={onRetryMyMatches}>
            Reintentar mis partidos
          </button>
        </p>
      )}

      {!isMyMatchesLoading && !myMatchesError && enrolledMatches.length === 0 && (
        <p>No tienes partidos inscritos.</p>
      )}

      {!isMyMatchesLoading && !myMatchesError && enrolledMatches.length > 0 && (
        <section className="matches-grid">
          {enrolledMatches.map((match) => {
            const playerConfirmation = player
              ? getPlayerConfirmation(match, player.id)
              : null
            const isJoined = match.players.some(({ id }) => id === player?.id)
            const canLeave =
              isJoined && match.status !== 'COMPLETED' && match.status !== 'CANCELLED'
            const canConfirmOrDecline =
              isJoined &&
              match.status === 'COMPLETED' &&
              isConfirmationPending(playerConfirmation)
            const isOperating = operatingMatchId === match.id

            return (
              <div key={match.id}>
                <MatchCard
                  time={formatMatchTime(match.dateTime)}
                  dateLabel={formatMatchDate(match.dateTime)}
                  statusLabel={matchStatusLabels[match.status]}
                  statusTone={matchStatusTones[match.status]}
                  place={match.place}
                  playerNames={match.players.map(({ name }) => ({ initial: name.slice(0, 1), name }))}
                  playerCountLabel={`${match.players.length}/4 jugadores`}
                  actionLabel="Ver partido"
                  onAction={() => onViewMatch?.(match)}
                  disabled={isOperating}
                  onLeave={canLeave ? handleLeaveMatch : undefined}
                  onConfirm={canConfirmOrDecline ? handleConfirmMatch : undefined}
                  onDecline={canConfirmOrDecline ? handleDeclineMatch : undefined}
                  matchId={match.id}
                >
                </MatchCard>
              </div>
            )
          })}
        </section>
      )}

      {operationError && (
        <p role="alert">{operationError}</p>
      )}
      </section>
      </div>
  )
}
