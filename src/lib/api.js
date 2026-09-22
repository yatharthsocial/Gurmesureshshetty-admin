import { getToken } from './auth.js'

// Falls back to production so the panel still works if VITE_API_BASE_URL is
// unset, but that should never happen in a real deploy — warn loudly so a
// missing env var is caught immediately instead of silently hitting prod.
if (import.meta.env.DEV && !import.meta.env.VITE_API_BASE_URL) {
  console.warn(
    'VITE_API_BASE_URL is not set — falling back to the production API. Set it in admin/.env.',
  )
}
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
