import { CVData } from '../types/cv'

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('smartcv_access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function clearAuthTokens() {
  localStorage.removeItem('smartcv_access_token')
  localStorage.removeItem('smartcv_refresh_token')
  localStorage.removeItem('smartcv_user_email')
  window.dispatchEvent(new Event('smartcv_auth_change'))
}

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  const err = await res.json().catch(() => ({}))
  let msg = err.detail || err.message || err.error
  if (!msg && err && typeof err === 'object') {
    const firstVal = Object.values(err)[0]
    if (firstVal !== undefined) {
      msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
    }
  }
  return msg || fallback
}

let activeRefreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  if (activeRefreshPromise) return activeRefreshPromise
  const refresh = localStorage.getItem('smartcv_refresh_token')
  if (!refresh) {
    clearAuthTokens()
    return null
  }

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (!res.ok) {
        clearAuthTokens()
        return null
      }
      const data = await res.json()
      if (data.access) {
        localStorage.setItem('smartcv_access_token', data.access)
      }
      if (data.refresh) {
        localStorage.setItem('smartcv_refresh_token', data.refresh)
      }
      return data.access || null
    } catch {
      return null
    } finally {
      activeRefreshPromise = null
    }
  })()

  return activeRefreshPromise
}

async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const makeRequest = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        ...(init.headers || {}),
        ...getAuthHeader(),
      },
    })

  let res = await makeRequest()
  if (res.status === 401) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      res = await makeRequest()
    }
  }
  return res
}

export interface AuthResponse {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    name: string
    isVerified: boolean
  }
}

export const ApiService = {
  // Authentication
  async register(data: { email: string; password: string; name: string; acceptedTerms: boolean }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Registration failed. Please check your details.'))
    }
    return res.json()
  },

  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Invalid email or password.'))
    }
    return res.json()
  },

  async logout(): Promise<void> {
    const refresh = localStorage.getItem('smartcv_refresh_token')
    try {
      if (refresh && localStorage.getItem('smartcv_access_token')) {
        await authFetch('/auth/logout/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh }),
        })
      }
    } catch {
      // Clear local auth even if server is unreachable
    } finally {
      clearAuthTokens()
    }
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Failed to submit password reset request.'))
    }
    return res.json()
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/reset-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Failed to reset password.'))
    }
    return res.json()
  },

  async getProfile() {
    const res = await authFetch('/auth/profile/')
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to load profile'))
    return res.json()
  },

  // Registered Cloud CVs
  async getCloudCVs(): Promise<CVData[]> {
    const res = await authFetch('/cvs/')
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to fetch CVs'))
    return res.json()
  },

  async saveCloudCV(cvData: CVData): Promise<CVData> {
    const res = await authFetch('/cvs/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to save CV'))
    return res.json()
  },

  async updateCloudCV(id: string, cvData: CVData): Promise<CVData> {
    const res = await authFetch(`/cvs/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to update CV'))
    return res.json()
  },

  async duplicateCV(id: string): Promise<CVData> {
    const res = await authFetch(`/cvs/${id}/duplicate/`, {
      method: 'POST',
    })
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to duplicate CV'))
    return res.json()
  },

  async deleteCloudCV(id: string): Promise<void> {
    const res = await authFetch(`/cvs/${id}/`, {
      method: 'DELETE',
    })
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to delete CV'))
  },

  async claimGuestCV(cvData: CVData): Promise<CVData> {
    const res = await authFetch('/cvs/claim/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error(await extractErrorMessage(res, 'Failed to claim guest CV'))
    return res.json()
  },
}
