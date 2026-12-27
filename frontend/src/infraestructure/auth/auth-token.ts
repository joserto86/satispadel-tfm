let accessToken: string | null = null
let tokenType = 'Bearer'

export const AUTH_SESSION_EXPIRED_EVENT = 'auth:session-expired'

export const getAccessToken = (): string | null => accessToken

export const getAuthorizationHeader = (): string | null =>
  accessToken ? `${tokenType} ${accessToken}` : null

export const setAccessToken = (token: string | null, type = 'Bearer'): void => {
  accessToken = token
  tokenType = token ? type : 'Bearer'
}
