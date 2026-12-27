import { useEffect, useState } from 'react'
import PlayerApiService from '../../infraestructure/player/player-service'
import MatchesApiService from '../../infraestructure/matches/matches-service'
import type { Player } from '../../infraestructure/player/player-definitions'
import type { UpdateOwnPlayerRequest } from '../../infraestructure/player/player-definitions'
import type { Match } from '../../infraestructure/matches/matches-definitions'
import HomeHeader from './components/HomeHeader'
import HomeSidebar from './components/HomeSidebar'
import HomeBottomNav from './components/HomeBottomNav'
import HomeMainContent from './components/HomeMainContent'
import MyMatches from './components/my-matches/MyMatches'
import { ProfileEditor } from '../profile/ProfileEditor'
import { ProfileSaveModal } from '../profile/ProfileSaveModal'
import { MatchResultModal } from './components/matches/MatchResultModal'
import MatchDetailModal from './components/matches/MatchDetailModal'

const playerApiService = new PlayerApiService()
const matchesApiService = new MatchesApiService()

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export default function HomeDashboard() {
  const [activeDate, setActiveDate] = useState(0)
  const [activeTab, setActiveTab] = useState('Inicio')
  const [darkMode, setDarkMode] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [player, setPlayer] = useState<Player | null>(null)
  const [isPlayerLoading, setIsPlayerLoading] = useState(true)
  const [playerError, setPlayerError] = useState<string | null>(null)
  const [playerRetryAttempt, setPlayerRetryAttempt] = useState(0)
  const [isProfileSaving, setIsProfileSaving] = useState(false)
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null)
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileSaveResult, setProfileSaveResult] = useState<{ status: 'success' | 'error'; player?: Player; message?: string } | null>(null)
  const [profileSaveModalOpen, setProfileSaveModalOpen] = useState(false)
  const [homeMatches, setHomeMatches] = useState<Match[]>([])
  const [isMatchesLoading, setIsMatchesLoading] = useState(true)
  const [matchesError, setMatchesError] = useState<string | null>(null)
  const [matchesRetryAttempt, setMatchesRetryAttempt] = useState(0)
  const [myMatches, setMyMatches] = useState<Match[]>([])
  const [isMyMatchesLoading, setIsMyMatchesLoading] = useState(true)
  const [myMatchesError, setMyMatchesError] = useState<string | null>(null)
  const [myMatchesRetryAttempt, setMyMatchesRetryAttempt] = useState(0)
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [isMatchOperating, setIsMatchOperating] = useState(false)
  const [isCreatingMatch, setIsCreatingMatch] = useState(false)
  const [matchOperationError, setMatchOperationError] = useState<string | null>(null)
  const [matchOperationSuccess, setMatchOperationSuccess] = useState<string | null>(null)
  const [matchCreationError, setMatchCreationError] = useState<string | null>(null)
  const [matchCreationResult, setMatchCreationResult] = useState<{ status: 'success' | 'error'; match?: Match; message?: string } | null>(null)
  const [matchCreationModalOpen, setMatchCreationModalOpen] = useState(false)

  const today = new Date()
  const todayLabel = today
    .toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .toUpperCase()
  const todaySummaryLabel = today.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const dates = Array.from({ length: 15 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() + index)

    return {
      day:
        index === 0
          ? 'HOY'
          : date
              .toLocaleDateString('es-ES', { weekday: 'short' })
              .replace(/\.$/, '')
              .toUpperCase(),
      date: date.toLocaleDateString('es-ES', { day: '2-digit' }),
      month: date
        .toLocaleDateString('es-ES', { month: 'short' })
        .replace(/\.$/, '')
        .toUpperCase(),
      dateIso: [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-'),
    }
  })

  async function savePlayerProfile(
    updates: UpdateOwnPlayerRequest
  ): Promise<Player | null> {
    setIsProfileSaving(true)
    setProfileSaveError(null)
    setProfileSaved(false)

    try {
      const updatedPlayer = await playerApiService.updateCurrentPlayer(updates)
      setPlayer(updatedPlayer)
      setProfileSaved(true)
      setProfileSaveResult({ status: 'success', player: updatedPlayer })
      setProfileSaveModalOpen(true)
      return updatedPlayer
    } catch (error: unknown) {
      console.error('Player profile update failed:', error)
      setProfileSaveError('No se pudieron guardar los cambios.')
      setProfileSaveResult({ status: 'error', message: 'No se pudieron guardar los cambios.' })
      setProfileSaveModalOpen(true)
      return null
    } finally {
      setIsProfileSaving(false)
    }
  }

  async function joinSelectedMatch(matchId: string): Promise<void> {
    setIsMatchOperating(true)
    setMatchOperationError(null)
    setMatchOperationSuccess(null)
    setMatchCreationError(null)

    try {
      const joinedPlayer = await matchesApiService.joinMatch(matchId)
      if (player) {
        setHomeMatches((currentMatches) =>
          currentMatches.map((match) =>
            match.id === matchId
              ? {
                  ...match,
                  status: joinedPlayer.matchStatus,
                  players: [
                    ...match.players.filter(({ id }) => id !== joinedPlayer.playerId),
                    {
                      id: joinedPlayer.playerId,
                      name: player.name,
                      slot: joinedPlayer.slot,
                      confirmation: joinedPlayer.confirmation,
                    },
                  ],
                }
              : match
          )
        )
      }
      setMatchesRetryAttempt((attempt) => attempt + 1)
      setSelectedMatch(null)
      setMatchOperationSuccess('Te has apuntado al partido.')
    } catch (error: unknown) {
      console.error('Match join failed:', error)
      setMatchOperationError('No se pudo apuntar al partido.')
    } finally {
      setIsMatchOperating(false)
    }
  }

  async function leaveSelectedMatch(matchId: string): Promise<void> {
    setIsMatchOperating(true)
    setMatchOperationError(null)
    setMatchOperationSuccess(null)
    setMatchCreationError(null)

    try {
      await matchesApiService.leaveMatch(matchId)
      setHomeMatches((currentMatches) =>
        currentMatches.flatMap((match) => {
          if (match.id !== matchId) return [match]

          const remainingPlayers = match.players.filter(
            ({ id }) => id !== player?.id
          )
          return remainingPlayers.length > 0
            ? [{ ...match, players: remainingPlayers }]
            : []
        })
      )
      setMatchesRetryAttempt((attempt) => attempt + 1)
      setSelectedMatch(null)
    } catch (error: unknown) {
      console.error('Match leave failed:', error)
      setMatchOperationError('No se pudo desinscribir del partido.')
    } finally {
      setIsMatchOperating(false)
    }
  }

  async function createMatch(dateTime: string): Promise<void> {
    setIsCreatingMatch(true)
    setMatchOperationError(null)
    setMatchCreationError(null)
    setMatchOperationSuccess(null)

    try {
      const createdMatch = await matchesApiService.createMatch(dateTime)
      setHomeMatches((currentMatches) =>
        [...currentMatches.filter(({ id }) => id !== createdMatch.id), createdMatch].sort(
          (left, right) =>
            new Date(left.dateTime).getTime() - new Date(right.dateTime).getTime()
        )
      )
      setMatchesRetryAttempt((attempt) => attempt + 1)
      setMatchCreationResult({ status: 'success', match: createdMatch })
      setMatchCreationModalOpen(true)
    } catch (error: unknown) {
      console.error('Match creation failed:', error)
      setMatchCreationResult({ status: 'error', message: 'No se pudo crear el partido.' })
      setMatchCreationModalOpen(true)
    } finally {
      setIsCreatingMatch(false)
    }
  }

  function retryMyMatches(): void {
    setIsMyMatchesLoading(true)
    setMyMatchesError(null)
    setMyMatchesRetryAttempt((attempt) => attempt + 1)
  }

  async function handleLeaveMyMatch(matchId: string): Promise<void> {
    await matchesApiService.leaveMatch(matchId)
    setMyMatches((current) =>
      current.flatMap((match) => {
        if (match.id !== matchId) return [match]
        const remainingPlayers = match.players.filter(
          ({ id }) => id !== player?.id
        )
        return remainingPlayers.length > 0
          ? [{ ...match, players: remainingPlayers }]
          : []
      })
    )
  }

  async function handleConfirmMyMatch(matchId: string): Promise<void> {
    await matchesApiService.confirmMatch(matchId)
    setMyMatches((current) =>
      current.map((match) =>
        match.id === matchId
          ? {
              ...match,
              players: match.players.map((matchPlayer) =>
                matchPlayer.id === player?.id
                  ? { ...matchPlayer, confirmation: 'CONFIRMED' }
                  : matchPlayer
              ),
            }
          : match
      )
    )
  }

  async function handleDeclineMyMatch(matchId: string): Promise<void> {
    await matchesApiService.declineMatch(matchId)
    setMyMatches((current) =>
      current.map((match) =>
        match.id === matchId
          ? {
              ...match,
              players: match.players.map((matchPlayer) =>
                matchPlayer.id === player?.id
                  ? { ...matchPlayer, confirmation: 'DECLINED' }
                  : matchPlayer
              ),
            }
          : match
      )
    )
  }

  useEffect(() => {
    let active = true

    playerApiService
      .getCurrentPlayer()
      .then((currentPlayer) => {
        if (!active) return
        setPlayer(currentPlayer)
        setPlayerError(null)
        setIsPlayerLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('Player profile loading failed:', error)
        setPlayerError('No se pudo cargar el perfil.')
        setIsPlayerLoading(false)
      })

    return () => {
      active = false
    }
  }, [playerRetryAttempt])

  useEffect(() => {
    let active = true

    matchesApiService
      .getFutureMatches()
      .then((futureMatches) => {
        if (!active) return
        setHomeMatches(futureMatches)
        setIsMatchesLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('Match list loading failed:', error)
        setMatchesError('No se pudieron cargar los partidos.')
        setIsMatchesLoading(false)
      })

    return () => {
      active = false
    }
  }, [activeTab, matchesRetryAttempt])

  useEffect(() => {
    let active = true

    if (activeTab !== 'Mis partidos') return

    const loadMyMatches = async () => {
      setIsMyMatchesLoading(true)
      setMyMatchesError(null)

      try {
        const matches = await matchesApiService.getMyMatches()
        if (!active) return
        setMyMatches(matches)
      } catch (error: unknown) {
        if (!active) return
        console.error('My matches loading failed:', error)
        setMyMatchesError('No se pudieron cargar los partidos inscritos.')
      } finally {
        if (active) setIsMyMatchesLoading(false)
      }
    }

    loadMyMatches()

    return () => {
      active = false
    }
  }, [activeTab, myMatchesRetryAttempt])

  return (
    <main className={darkMode ? 'app-shell dark-shell' : 'app-shell'}>
      <HomeSidebar
        isOpen={adminOpen}
        activeTab={activeTab}
        playerName={player?.name}
        playerInitials={player ? getInitials(player.name) : ''}
        memberSince={player ? new Date(player.createdAt).getFullYear() : undefined}
        onSelectTab={setActiveTab}
      />

      <section className="content-wrap">
        <HomeHeader
          activeTab={activeTab}
          playerName={player?.name}
          playerInitials={player ? getInitials(player.name) : ''}
          isDarkMode={darkMode}
          onToggleTheme={() => setDarkMode(!darkMode)}
          onOpenMenu={() => setAdminOpen(!adminOpen)}
          onOpenProfile={() => setActiveTab('Mi perfil')}
        />

        {activeTab === 'Mi perfil' ? (
          <ProfileEditor
            key={player?.updatedAt ?? 'loading'}
            player={player}
            isPlayerLoading={isPlayerLoading}
            playerError={playerError}
            onRetryPlayer={() => {
              setIsPlayerLoading(true)
              setPlayerError(null)
              setPlayerRetryAttempt((attempt) => attempt + 1)
            }}
            onSave={savePlayerProfile}
            isSaving={isProfileSaving}
            hasSaved={profileSaved}
            saveError={profileSaveError}
            onSaveErrorClose={() => setProfileSaveError(null)}
            onCancel={() => setActiveTab('Inicio')}
          />
        ) : activeTab === 'Mis partidos' ? (
          <MyMatches
            player={player}
            myMatches={myMatches}
            isMyMatchesLoading={isMyMatchesLoading}
            myMatchesError={myMatchesError}
            onRetryMyMatches={retryMyMatches}
            onLeaveMatch={handleLeaveMyMatch}
            onConfirmMatch={handleConfirmMyMatch}
            onDeclineMatch={handleDeclineMyMatch}
            onViewMatch={(match) => {
              setMatchOperationError(null)
              setSelectedMatch(match)
            }}
          />
        ) : (
          <HomeMainContent
            player={player}
            isPlayerLoading={isPlayerLoading}
            playerError={playerError}
            onRetryPlayer={() => {
              setIsPlayerLoading(true)
              setPlayerError(null)
              setPlayerRetryAttempt((attempt) => attempt + 1)
            }}
            matches={homeMatches}
            isMatchesLoading={isMatchesLoading}
            matchesError={matchesError}
            onRetryMatches={() => {
              setIsMatchesLoading(true)
              setMatchesError(null)
              setMatchesRetryAttempt((attempt) => attempt + 1)
            }}
            todayLabel={todayLabel}
            todaySummaryLabel={todaySummaryLabel}
            dates={dates}
            activeDate={activeDate}
            onSelectDate={setActiveDate}
            onOpenMatch={(match) => {
              setMatchOperationError(null)
              setSelectedMatch(match)
            }}
            onCreateMatch={(dateTime) => void createMatch(dateTime)}
            onJoinMatch={(matchId) => void joinSelectedMatch(matchId)}
            onLeaveMatch={(matchId) => void leaveSelectedMatch(matchId)}
            matchOperationSuccess={matchOperationSuccess}
            matchCreationError={matchCreationError}
            isCreatingMatch={isCreatingMatch}
          />
        )}

        {selectedMatch && (
          <MatchDetailModal
            match={selectedMatch}
            player={player}
            isOperating={isMatchOperating}
            error={matchOperationError}
            onJoin={(matchId) => void joinSelectedMatch(matchId)}
            onLeave={(matchId) => void leaveSelectedMatch(matchId)}
            onClose={() => setSelectedMatch(null)}
          />
        )}

        {profileSaveModalOpen && profileSaveResult && (
          <ProfileSaveModal
            isOpen
            onClose={() => setProfileSaveModalOpen(false)}
            result={profileSaveResult}
          />
        )}

        {matchCreationModalOpen && matchCreationResult && (
          <MatchResultModal
            isOpen
            onClose={() => setMatchCreationModalOpen(false)}
            result={matchCreationResult}
          />
        )}

        <HomeBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </section>
    </main>
  )
}
