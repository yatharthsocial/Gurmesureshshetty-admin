const TOKEN_KEY = 'admin_token'

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

function base64UrlDecode(segment) {
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(segment.length + ((4 - (segment.length % 4)) % 4), '=')
  return atob(padded)
}

// Returns the decoded payload, or null if the token is missing/malformed.
// Structure and expiration are checked by callers — the backend remains the
// source of truth for signature validity and authorization on every real request.
function decodeTokenPayload(token) {
  if (!token || typeof token !== 'string') return null

  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    return JSON.parse(base64UrlDecode(parts[1]))
  } catch {
    return null
  }
}

export function isTokenValid(token) {
  const payload = decodeTokenPayload(token)
  if (!payload || typeof payload.exp !== 'number') return false
  return payload.exp * 1000 > Date.now()
}

export function isAuthenticated() {
  return isTokenValid(getToken())
}

export function getAdminEmail() {
  const payload = decodeTokenPayload(getToken())
  return typeof payload?.email === 'string' ? payload.email : null
}
