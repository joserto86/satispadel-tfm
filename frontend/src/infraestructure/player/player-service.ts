import { apiClient } from '../api/http-client'
import type { Player, UpdateOwnPlayerRequest } from './player-definitions'

class PlayerApiService {
  async getCurrentPlayer(): Promise<Player> {
    const response = await apiClient.get<Player>('/players/me')
    return response.data
  }

  async updateCurrentPlayer(
    updates: UpdateOwnPlayerRequest
  ): Promise<Player> {
    if (Object.keys(updates).length === 0) {
      throw new Error('At least one player field must be provided.')
    }

    const response = await apiClient.patch<Player>('/players/me', updates)
    return response.data
  }
}

export default PlayerApiService
