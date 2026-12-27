export type MatchStatus = 'OPEN' | 'COMPLETED' | 'CONFIRMED' | 'CANCELLED'

export interface MatchPlayer {
  id: string
  name: string
  slot: number
  confirmation: 'PENDING' | 'CONFIRMED' | 'DECLINED' | null
}

export interface Match {
  id: string
  dateTime: string
  status: MatchStatus
  players: MatchPlayer[]
  place?: string | null
}

export interface MatchListResponse {
  items: Match[]
}

export interface JoinMatchResult {
  matchId: string
  playerId: string
  slot: number
  matchStatus: MatchStatus
  confirmation: 'PENDING' | 'CONFIRMED' | 'DECLINED' | null
}
