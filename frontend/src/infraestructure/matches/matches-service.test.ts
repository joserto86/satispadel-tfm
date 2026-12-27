import type { AxiosAdapter, AxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'
import { apiClient } from '../api/http-client'
import { setAccessToken } from '../auth/auth-token'
import MatchesApiService from './matches-service'

describe('MatchesApiService', () => {
  afterEach(() => {
    apiClient.defaults.adapter = undefined
    setAccessToken(null)
  })

  it('creates a match with only the selected date and time', async () => {
    let requestMethod: string | undefined
    let requestUrl: string | undefined
    let requestBody: unknown
    const adapter: AxiosAdapter = async (config) => {
      requestMethod = config.method
      requestUrl = config.url
      requestBody =
        typeof config.data === 'string' ? JSON.parse(config.data) : config.data

      return {
        data: {
          id: 'created-match',
          dateTime: '2026-11-16T17:00:00+01:00',
          status: 'OPEN',
          players: [],
          place: null,
        },
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().createMatch('2026-11-16T17:00:00+01:00')
    ).resolves.toMatchObject({ id: 'created-match', status: 'OPEN' })

    expect(requestMethod).toBe('post')
    expect(requestUrl).toBe('/matches')
    expect(requestBody).toEqual({ dateTime: '2026-11-16T17:00:00+01:00' })
  })

  it('joins the selected match through its own endpoint', async () => {
    let requestMethod: string | undefined
    let requestUrl: string | undefined
    const adapter: AxiosAdapter = async (config) => {
      requestMethod = config.method
      requestUrl = config.url

      return {
        data: {
          matchId: 'match-1',
          playerId: 'player-1',
          slot: 2,
          matchStatus: 'OPEN',
          confirmation: null,
        },
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().joinMatch('match-1')
    ).resolves.toMatchObject({ matchId: 'match-1', slot: 2 })

    expect(requestMethod).toBe('post')
    expect(requestUrl).toBe('/matches/match-1/players')
  })

  it('leaves the selected open match through its own endpoint', async () => {
    let requestMethod: string | undefined
    let requestUrl: string | undefined
    const adapter: AxiosAdapter = async (config) => {
      requestMethod = config.method
      requestUrl = config.url

      return {
        data: null,
        status: 204,
        statusText: 'No Content',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().leaveMatch('match-1')
    ).resolves.toBeUndefined()

    expect(requestMethod).toBe('delete')
    expect(requestUrl).toBe('/matches/match-1/players')
  })

  it('keeps future cancelled matches available for viewing their details', async () => {
    const cancelledMatch = {
      id: 'cancelled-match',
      dateTime: '2099-01-01T18:00:00Z',
      status: 'CANCELLED',
      players: [],
    }
    const adapter: AxiosAdapter = async (config) => ({
      data: {
        items: [cancelledMatch],
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter

    await expect(new MatchesApiService().getFutureMatches()).resolves.toEqual([
      cancelledMatch,
    ])
  })

  it('excludes matches at or before the request reference time', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: {
        items: [
          {
            id: 'past-match',
            dateTime: '2000-01-01T18:00:00Z',
            status: 'OPEN',
            players: [],
          },
        ],
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter

    await expect(new MatchesApiService().getFutureMatches()).resolves.toEqual([])
  })

  it('sends the reference time and ascending date-time sort parameters', async () => {
    let from: string | undefined
    let sortBy: unknown
    let sortOrder: unknown
    const adapter: AxiosAdapter = async (config) => {
      from = config.params?.from
      sortBy = config.params?.sortBy
      sortOrder = config.params?.sortOrder

      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await new MatchesApiService().getFutureMatches()

    expect(from).toBeDefined()
    expect(Number.isNaN(Date.parse(from ?? ''))).toBe(false)
    expect(sortBy).toBe('dateTime')
    expect(sortOrder).toBe('asc')
  })

  it('fetches the enrolled player matches without sending playerId', async () => {
    let requestUrl: string | undefined
    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url

      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await new MatchesApiService().getMyMatches()

    expect(requestUrl).toBe('/players/matches')
  })

  it('returns the enrolled matches from the players matches endpoint', async () => {
    const enrolledMatch = {
      id: 'enrolled-match',
      dateTime: '2026-12-20T18:00:00+01:00',
      status: 'OPEN',
      players: [
        { id: 'player-1', name: 'Alex Jugador', slot: 1, confirmation: null },
      ],
      place: 'Pista 01',
    }
    const adapter: AxiosAdapter = async () => ({
      data: { items: [enrolledMatch] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as AxiosRequestConfig,
    })

    apiClient.defaults.adapter = adapter

    await expect(new MatchesApiService().getMyMatches()).resolves.toEqual([
      enrolledMatch,
    ])
  })

  it('propagates errors from the enrolled matches endpoint', async () => {
    const adapter: AxiosAdapter = async () => {
      throw new Error('Enrolled matches unavailable')
    }

    apiClient.defaults.adapter = adapter

    await expect(new MatchesApiService().getMyMatches()).rejects.toThrow(
      'Enrolled matches unavailable'
    )
  })

  it('confirms a match through its own endpoint without sending playerId', async () => {
    let requestUrl: string | undefined
    let requestBody: unknown
    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url
      requestBody =
        typeof config.data === 'string' ? JSON.parse(config.data) : config.data

      return {
        data: null,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().confirmMatch('match-1')
    ).resolves.toBeUndefined()

    expect(requestUrl).toBe('/matches/match-1/confirmation')
    expect(requestBody).toEqual({ decision: 'CONFIRMED' })
  })

  it('declines a match through its own endpoint without sending playerId', async () => {
    let requestUrl: string | undefined
    let requestBody: unknown
    const adapter: AxiosAdapter = async (config) => {
      requestUrl = config.url
      requestBody =
        typeof config.data === 'string' ? JSON.parse(config.data) : config.data

      return {
        data: null,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().declineMatch('match-1')
    ).resolves.toBeUndefined()

    expect(requestUrl).toBe('/matches/match-1/confirmation')
    expect(requestBody).toEqual({ decision: 'DECLINED' })
  })

  it('propagates errors from the confirm endpoint', async () => {
    const adapter: AxiosAdapter = async () => {
      throw new Error('Confirm unavailable')
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().confirmMatch('match-1')
    ).rejects.toThrow('Confirm unavailable')
  })

  it('propagates errors from the decline endpoint', async () => {
    const adapter: AxiosAdapter = async () => {
      throw new Error('Decline unavailable')
    }

    apiClient.defaults.adapter = adapter

    await expect(
      new MatchesApiService().declineMatch('match-1')
    ).rejects.toThrow('Decline unavailable')
  })
})
