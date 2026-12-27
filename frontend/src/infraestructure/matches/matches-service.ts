import { apiClient } from '../api/http-client'
import type {
  JoinMatchResult,
  Match,
  MatchListResponse,
} from './matches-definitions'

class MatchesApiService {
  async createMatch(dateTime: string): Promise<Match> {
    const response = await apiClient.post<Match>('/matches', { dateTime })
    return response.data
  }

  async joinMatch(matchId: string): Promise<JoinMatchResult> {
    const response = await apiClient.post<JoinMatchResult>(
      `/matches/${matchId}/players`
    )
    return response.data
  }

  async leaveMatch(matchId: string): Promise<void> {
    await apiClient.delete(`/matches/${matchId}/players`)
  }

  async getFutureMatches(): Promise<Match[]> {
    const referenceTime = new Date()
    const response = await apiClient.get<MatchListResponse>('/matches', {
      params: {
        from: referenceTime.toISOString(),
        sortBy: 'dateTime',
        sortOrder: 'asc',
      },
    })

    return response.data.items.filter(
      (match) => new Date(match.dateTime).getTime() > referenceTime.getTime()
    )
  }

  async getMyMatches(): Promise<Match[]> {
    const response = await apiClient.get<MatchListResponse>('/players/matches')
    return response.data.items
  }

  async confirmMatch(matchId: string): Promise<void> {
    await apiClient.post(`/matches/${matchId}/confirmation`, {
      decision: 'CONFIRMED',
    })
  }

  async declineMatch(matchId: string): Promise<void> {
    await apiClient.post(`/matches/${matchId}/confirmation`, {
      decision: 'DECLINED',
    })
  }
}

export default MatchesApiService
