import { getToken } from './auth.js'

export const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://gurmesureshshetty-backend-production.up.railway.app'

export class UnauthorizedError extends Error {}

// Attaches the stored JWT to every call; throws UnauthorizedError on a 401
// so callers can clear the session and redirect to /login.
export async function apiFetch(path, options = {}) {
  const token = getToken()
  const headers = { ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (res.status === 401) {
    throw new UnauthorizedError()
  }
  if (!res.ok) {
    const err = new Error(`Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return res.json()
}
