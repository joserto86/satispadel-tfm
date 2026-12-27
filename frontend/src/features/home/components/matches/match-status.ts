import type { MatchStatus } from '../../../../infraestructure/matches/matches-definitions'

export const matchStatusLabels: Record<MatchStatus, string> = {
  OPEN: 'Abierto',
  COMPLETED: 'Pendiente de confirmación',
  CONFIRMED: 'Confirmado',
  CANCELLED: 'Cancelado',
}

export const matchStatusTones: Record<MatchStatus, string> = {
  OPEN: 'mint',
  COMPLETED: 'orange',
  CONFIRMED: 'violet',
  CANCELLED: 'violet',
}
