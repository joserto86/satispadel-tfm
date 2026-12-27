import axios, { type InternalAxiosRequestConfig } from 'axios'
import {
  AUTH_SESSION_EXPIRED_EVENT,
  getAuthorizationHeader,
  setAccessToken,
} from '../auth/auth-token'
import type { LoginResponse } from '../auth/auth-definitions'
import { API_BASE_URL } from '../env'

const PUBLIC_AUTH_PATHS = new Set(['/auth/login', '/auth/refresh'])

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

let refreshRequest: Promise<LoginResponse> | null = null

function refreshAccessToken(): Promise<LoginResponse> {
  if (!refreshRequest) {
    refreshRequest = apiClient
      .post<LoginResponse>('/auth/refresh')
      .then(({ data }) => data)
      .finally(() => {
        refreshRequest = null
      })
  }

  return refreshRequest
}

function expireSession(): void {
  setAccessToken(null)
  window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
}

apiClient.interceptors.request.use((config) => {
  const requestPath = config.url?.split('?')[0]

  if (requestPath && PUBLIC_AUTH_PATHS.has(requestPath)) {
    config.headers.delete('Authorization')
    return config
  }

  const authorizationHeader = getAuthorizationHeader()
  if (authorizationHeader) {
    config.headers.set('Authorization', authorizationHeader)
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    const config = error.config as RetryableRequestConfig | undefined
    const requestPath = config?.url?.split('?')[0]

    if (!config || (requestPath && PUBLIC_AUTH_PATHS.has(requestPath))) {
      return Promise.reject(error)
    }

    if (config._retry) {
      expireSession()
      return Promise.reject(error)
    }

    config._retry = true

    try {
      const { accessToken, tokenType } = await refreshAccessToken()
      setAccessToken(accessToken, tokenType)
      config.headers.set('Authorization', getAuthorizationHeader())
      return apiClient.request(config)
    } catch (refreshError) {
      expireSession()
      return Promise.reject(refreshError)
    }
  }
)
