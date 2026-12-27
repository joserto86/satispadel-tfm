import type { AxiosAdapter } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'
import { apiClient } from '../api/http-client'
import PlayerApiService from './player-service'

const PLAYER = {
  playerId: 'player-1',
  name: 'Alex Nuevo',
  surname: 'Martínez',
  nickname: 'alex-padel',
  email: 'alex@example.com',
  phone: '+34600111222',
  position: 'right' as const,
  active: true,
  isAdmin: false,
  createdAt: '2022-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

describe('PlayerApiService', () => {
  afterEach(() => {
    apiClient.defaults.adapter = undefined
  })

  it('updates the authenticated player and returns the API representation', async () => {
    let requestUrl: string | undefined
    let requestMethod: string | undefined
    let requestBody: unknown
    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url
      requestMethod = config.method
      requestBody =
        typeof config.data === 'string' ? JSON.parse(config.data) : config.data

      return {
        data: PLAYER,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new PlayerApiService().updateCurrentPlayer({
        name: 'Alex Nuevo',
        surname: 'Martínez',
        nickname: 'alex-padel',
        position: 'right',
      })
    ).resolves.toEqual(PLAYER)

    expect(requestMethod).toBe('patch')
    expect(requestUrl).toBe('/players/me')
    expect(requestBody).toEqual({
      name: 'Alex Nuevo',
      surname: 'Martínez',
      nickname: 'alex-padel',
      position: 'right',
    })
  })

  it('rejects an empty update instead of sending a body forbidden by the contract', async () => {
    let requestSent = false
    const adapter: AxiosAdapter = async (config) => {
      requestSent = true

      return {
        data: PLAYER,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new PlayerApiService().updateCurrentPlayer({})
    ).rejects.toThrow('At least one player field must be provided.')
    expect(requestSent).toBe(false)
  })
})
