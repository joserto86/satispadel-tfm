import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthApiService from './auth-service'
import type { LoginResponse } from './auth-definitions'

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }))

vi.mock('../api/http-client', () => ({
  apiClient: { post: postMock },
}))

const TOKENS: LoginResponse = {
  accessToken: 'access-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  refreshTokenExpiresAt: '2026-10-27T12:00:00Z',
}

describe('AuthApiService', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('uses the shared API client for login', async () => {
    postMock.mockResolvedValueOnce({ data: TOKENS })
    const service = new AuthApiService()

    await expect(
      service.login({ email: 'player@example.com', password: 'secret' })
    ).resolves.toEqual(TOKENS)
    expect(postMock).toHaveBeenCalledWith('/auth/login', {
      email: 'player@example.com',
      password: 'secret',
    })
  })

  it('renews the access token using the refresh cookie without a request body', async () => {
    postMock.mockResolvedValueOnce({ data: TOKENS })
    const service = new AuthApiService()

    await expect(service.refreshToken()).resolves.toEqual(TOKENS)
    expect(postMock).toHaveBeenCalledWith('/auth/refresh')
  })
})
