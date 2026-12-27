import { AxiosError, type AxiosAdapter } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './http-client'
import { getAccessToken, setAccessToken } from '../auth/auth-token'

const adapter: AxiosAdapter = async (config) => ({
  data: {},
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
})

afterEach(() => {
  apiClient.defaults.adapter = undefined
  setAccessToken(null)
})

describe('apiClient', () => {
  it('adds the bearer token and includes credentials on protected requests', async () => {
    setAccessToken('access-token')

    const response = await apiClient.get('/matches', { adapter })

    expect(response.config.headers.get('Authorization')).toBe(
      'Bearer access-token'
    )
    expect(response.config.withCredentials).toBe(true)
  })

  it('does not send the access token to public login and refresh endpoints', async () => {
    setAccessToken('access-token')

    const loginResponse = await apiClient.post('/auth/login', {}, { adapter })
    const refreshResponse = await apiClient.post(
      '/auth/refresh',
      undefined,
      { adapter }
    )

    expect(loginResponse.config.headers.get('Authorization')).toBeUndefined()
    expect(refreshResponse.config.headers.get('Authorization')).toBeUndefined()
  })

  it('refreshes an expired token and retries a protected request once', async () => {
    let protectedRequests = 0
    let refreshRequests = 0
    const authorizationHeaders: (string | undefined)[] = []
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshRequests += 1
        return {
          data: {
            accessToken: 'new-access-token',
            tokenType: 'Bearer',
            expiresIn: 900,
            refreshTokenExpiresAt: '2026-10-27T12:00:00Z',
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      protectedRequests += 1
      authorizationHeaders.push(config.headers.get('Authorization'))

      if (protectedRequests === 1) {
        const response = {
          data: {},
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
        }
        throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
      }

      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    setAccessToken('expired-access-token')

    const response = await apiClient.get('/matches')

    expect(response.status).toBe(200)
    expect(protectedRequests).toBe(2)
    expect(refreshRequests).toBe(1)
    expect(authorizationHeaders).toEqual([
      'Bearer expired-access-token',
      'Bearer new-access-token',
    ])
    expect(getAccessToken()).toBe('new-access-token')
  })

  it('clears the token and ends the session when refresh is unauthorized', async () => {
    const dispatchEvent = vi.spyOn(window, 'dispatchEvent')
    const adapter: AxiosAdapter = async (config) => {
      const response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      }
      throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
    }

    apiClient.defaults.adapter = adapter
    setAccessToken('expired-access-token')

    await expect(apiClient.get('/matches')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(getAccessToken()).toBeNull()
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth:session-expired' })
    )
  })

  it('shares one refresh request between concurrent unauthorized requests', async () => {
    let protectedRequests = 0
    let refreshRequests = 0
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshRequests += 1
        await new Promise((resolve) => setTimeout(resolve, 10))
        return {
          data: {
            accessToken: 'new-access-token',
            tokenType: 'Bearer',
            expiresIn: 900,
            refreshTokenExpiresAt: '2026-10-27T12:00:00Z',
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      protectedRequests += 1
      if (protectedRequests <= 2) {
        const response = {
          data: {},
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
        }
        throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
      }

      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    setAccessToken('expired-access-token')

    const responses = await Promise.all([
      apiClient.get('/matches'),
      apiClient.get('/players/me'),
    ])

    expect(responses.map(({ status }) => status)).toEqual([200, 200])
    expect(refreshRequests).toBe(1)
  })

  it('does not retry again when the renewed token is also unauthorized', async () => {
    let protectedRequests = 0
    let refreshRequests = 0
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshRequests += 1
        return {
          data: {
            accessToken: 'new-access-token',
            tokenType: 'Bearer',
            expiresIn: 900,
            refreshTokenExpiresAt: '2026-10-27T12:00:00Z',
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      protectedRequests += 1
      const response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      }
      throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
    }

    apiClient.defaults.adapter = adapter
    setAccessToken('expired-access-token')

    await expect(apiClient.get('/matches')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(protectedRequests).toBe(2)
    expect(refreshRequests).toBe(1)
    expect(getAccessToken()).toBeNull()
  })
})
