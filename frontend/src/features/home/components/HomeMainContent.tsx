import { Fragment, useEffect, useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react'
import type { Player } from '../../../infraestructure/player/player-definitions'
import type { Match } from '../../../infraestructure/matches/matches-definitions'
import MatchCard from './matches/MatchCard'
import { matchStatusLabels, matchStatusTones } from './matches/match-status'

interface DateOption {
  day: string
  date: string
  month: string
  dateIso?: string
}

interface HomeMainContentProps {
  player: Player | null
  isPlayerLoading: boolean
  playerError: string | null
  onRetryPlayer: () => void
  matches: Match[]
  isMatchesLoading: boolean
  matchesError: string | null
  onRetryMatches: () => void
  todayLabel: string
  todaySummaryLabel: string
  dates: DateOption[]
  activeDate: number
  onSelectDate: (index: number) => void
  onOpenMatch?: (match: Match) => void
  onCreateMatch?: (dateTime: string) => void
  onJoinMatch?: (matchId: string) => void
  onLeaveMatch?: (matchId: string) => void
  matchOperationSuccess?: string | null
  matchCreationError?: string | null
  isCreatingMatch?: boolean
}

const WEEKDAY_SCHEDULE = ['17:00', '18:30', '20:00', '21:30']
const WEEKEND_SCHEDULE = ['09:30', '11:00']
const DATES_PER_VIEW = 7

function getLocalDateIso(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function getScheduleTimes(selectedDate: DateOption): string[] {
  let schedule: string[]

  if (selectedDate.dateIso) {
    const day = new Date(`${selectedDate.dateIso}T12:00:00`).getDay()
    schedule = day === 0 || day === 6 ? WEEKEND_SCHEDULE : WEEKDAY_SCHEDULE
  } else {
    schedule = ['SÁB', 'DOM'].includes(selectedDate.day)
      ? WEEKEND_SCHEDULE
      : WEEKDAY_SCHEDULE
  }

  const now = new Date()
  if (selectedDate.dateIso !== getLocalDateIso(now)) return schedule

  return schedule.filter((time) => {
    const scheduleDate = new Date(`${selectedDate.dateIso}T${time}:00`)
    return scheduleDate.getTime() > now.getTime()
  })
}

function isMatchAtScheduleTime(match: Match, dateIso: string | undefined, time: string): boolean {
  if (!dateIso) return false

  const matchDate = new Date(match.dateTime)
  if (Number.isNaN(matchDate.getTime())) return false

  const localTime = `${String(matchDate.getHours()).padStart(2, '0')}:${String(
    matchDate.getMinutes()
  ).padStart(2, '0')}`

  return getLocalDateIso(matchDate) === dateIso && localTime === time
}

function getLocalDateTime(dateIso: string, time: string): string {
  const date = new Date(`${dateIso}T${time}:00`)
  const offsetMinutes = -date.getTimezoneOffset()
  const offsetSign = offsetMinutes >= 0 ? '+' : '-'
  const absoluteOffset = Math.abs(offsetMinutes)
  const offsetHours = String(Math.floor(absoluteOffset / 60)).padStart(2, '0')
  const offsetRemainder = String(absoluteOffset % 60).padStart(2, '0')

  return `${dateIso}T${time}:00${offsetSign}${offsetHours}:${offsetRemainder}`
}

export default function HomeMainContent({
  player,
  isPlayerLoading,
  playerError,
  onRetryPlayer,
  matches,
  isMatchesLoading,
  matchesError,
  onRetryMatches,
  todayLabel,
  todaySummaryLabel,
  dates,
  activeDate,
  onSelectDate,
  onOpenMatch,
  onCreateMatch,
  onJoinMatch,
  onLeaveMatch,
  matchOperationSuccess,
  matchCreationError,
  isCreatingMatch = false,
}: HomeMainContentProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const swiperRef = useRef<any>(null)
  const nextPlayerMatch = player
    ? matches.find(
        (match) =>
          match.status !== 'CANCELLED' &&
          match.players.some(({ id }) => id === player.id)
      )
    : undefined
  const matchesCountLabel = `${matches.length} ${matches.length === 1 ? 'partido' : 'partidos'}`
  const selectedDate = dates[activeDate]
  const scheduleTimes = selectedDate ? getScheduleTimes(selectedDate) : WEEKDAY_SCHEDULE

  useEffect(() => {
    const swiper = swiperRef.current?.swiper
    if (swiper && swiper.activeIndex !== activeDate) {
      swiper.slideTo(activeDate)
    }
  }, [activeDate, swiperRef])

  function handleSelectDate(index: number): void {
    swiperRef.current?.swiper?.slideTo(index)
    onSelectDate(index)
  }

  function handleCarouselPrev(): void {
    swiperRef.current?.swiper?.slidePrev()
  }

  function handleCarouselNext(): void {
    swiperRef.current?.swiper?.slideNext()
  }

  function createMatchAtTime(time: string, label: string) {
    const dateIso = selectedDate?.dateIso

    return (
      <MatchCard
        key={`create-${time}`}
        time={time}
        statusLabel="Disponible"
        statusTone="mint"
        playerNames={[]}
        playerCountLabel=""
        showPlace={false}
        actionLabel={isCreatingMatch ? 'Creando...' : label}
        onAction={() => {
          if (dateIso) onCreateMatch?.(getLocalDateTime(dateIso, time))
        }}
        disabled={isCreatingMatch}
      />
    )
  }

  return (
    <div className="content">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">{todayLabel}</p>
          <h1>¡Vamos a jugar!</h1>
          <p className="subtitle">Encuentra tu próximo partido y disfruta del juego.</p>
        </div>
      </div>

      {isPlayerLoading && <p role="status">Cargando tu perfil...</p>}
      {playerError && (
        <p role="alert">
          {playerError}{' '}
          <button type="button" onClick={onRetryPlayer}>
            Reintentar perfil
          </button>
        </p>
      )}

      {matchOperationSuccess && (
        <p className="match-operation-notice" role="status">
          {matchOperationSuccess}
        </p>
      )}
      {matchCreationError && (
        <p className="match-operation-error" role="alert">
          {matchCreationError}
        </p>
      )}

      <section className="search-card">
        <div className="search-card-head">
          <div>
            <span className="section-kicker">DISPONIBILIDAD</span>
            <h2>Encuentra un partido</h2>
          </div>
        </div>
        <div className="date-row" aria-label="Seleccionar fecha">
          <button
            className="date-arrow date-arrow-prev"
            slot="button-prev"
            aria-label="Días anteriores"
            onClick={handleCarouselPrev}
          >
            <ChevronLeft size={18} />
          </button>
          <Swiper
            ref={swiperRef}
            modules={[Navigation]}
            slidesPerView={DATES_PER_VIEW}
            spaceBetween={9}
            navigation={{
              prevEl: '.date-arrow-prev',
              nextEl: '.date-arrow-next',
            }}
          >
            {dates.map((item, index) => (
              <SwiperSlide key={item.date + item.day}>
                <button
                  className={
                    activeDate === index
                      ? 'date-chip selected'
                      : 'date-chip'
                  }
                  onClick={() => handleSelectDate(index)}
                >
                  <span>{item.day}</span>
                  <strong>{item.date}</strong>
                  <small>{item.month}</small>
                </button>
              </SwiperSlide>
            ))}
          </Swiper>
          <button
            className="date-arrow date-arrow-next"
            slot="button-next"
            aria-label="Días siguientes"
            onClick={handleCarouselNext}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Partidos disponibles</h2>
          <p>Hoy, {todaySummaryLabel} · {matchesCountLabel}</p>
        </div>
        <button className="view-all">Ver todos <ChevronRight size={15} /></button>
      </div>

      <section className="matches-grid">
        {isMatchesLoading && <p role="status">Cargando partidos...</p>}
        {!isMatchesLoading && !matchesError &&
          scheduleTimes.map((time) => {
            const matchesAtTime = matches.filter((match) =>
              isMatchAtScheduleTime(match, selectedDate?.dateIso, time)
            )
            const hasOpenMatch = matchesAtTime.some((match) => match.status === 'OPEN')

            if (matchesAtTime.length > 0) {
              return (
                <Fragment key={time}>
                  {matchesAtTime.map((match) => {
                    const isEnrolled =
                      player !== null &&
                      match.players.some(({ id }) => id === player.id)
                    const isOpen = match.status === 'OPEN'

                    let actionLabel: string
                    let onAction: (() => void) | undefined
                    let onLeave: ((matchId: string) => void) | undefined

                    if (isOpen && isEnrolled && onLeaveMatch) {
                      actionLabel = 'Ver Partido'
                      onAction = () => onOpenMatch?.(match)
                      onLeave = onLeaveMatch
                    } else if (isOpen && !isEnrolled && onJoinMatch) {
                      actionLabel = 'Apuntarme al partido'
                      onAction = () => onJoinMatch(match.id)
                    } else {
                      actionLabel = 'Ver Partido'
                      onAction = () => onOpenMatch?.(match)
                    }

                    return (
                      <MatchCard
                        key={match.id}
                        time={time}
                        statusLabel={matchStatusLabels[match.status]}
                        statusTone={matchStatusTones[match.status]}
                        place={match.place}
                        playerNames={match.players.map(({ name }) => ({ initial: name.slice(0, 1), name }))}
                        playerCountLabel={`${match.players.length}/4 jugadores`}
                        actionLabel={actionLabel}
                        onAction={onAction}
                        onLeave={onLeave}
                        matchId={match.id}
                      />
                    )
                  })}
                  {!hasOpenMatch && createMatchAtTime(time, 'Crear otro partido')}
                </Fragment>
              )
            }

            return createMatchAtTime(time, 'Crear partido')
          })}
        {matchesError && (
          <p role="alert">
            {matchesError}{' '}
            <button type="button" onClick={onRetryMatches}>
              Reintentar partidos
            </button>
          </p>
        )}
      </section>

      <section className="bottom-grid">
        <div className="info-card purple-card">
          <div className="info-icon"><Users size={20} /></div>
          <div><span>Tu actividad</span><strong>Sin datos disponibles</strong></div>
          <ChevronRight size={18} />
        </div>
        <div className="info-card cream-card">
          <div className="info-icon"><CalendarDays size={20} /></div>
          <div>
            <span>Próximo partido</span>
            {isPlayerLoading || isMatchesLoading ? (
              <strong>Cargando...</strong>
            ) : playerError || matchesError ? (
              <strong>No disponible</strong>
            ) : nextPlayerMatch ? (
              <>
                <strong>
                  {new Date(nextPlayerMatch.dateTime).toLocaleString('es-ES', {
                    weekday: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </strong>
                <small>
                  {nextPlayerMatch.place ?? 'Pendiente de asignar'} · {nextPlayerMatch.players.length} jugadores
                </small>
              </>
            ) : (
              <strong>Sin próximos partidos</strong>
            )}
          </div>
          <ChevronRight size={18} />
        </div>
      </section>
    </div>
  )
}
