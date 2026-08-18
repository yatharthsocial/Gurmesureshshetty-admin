import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../lib/api.js'
import { saveToken } from '../lib/auth.js'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        setError('Incorrect email or password.')
        setPassword('')
        return
      }

      const data = await res.json()
      saveToken(data.token)
      navigate('/dashboard', { replace: true })
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand">
          <span className="login-brand-mark">GS</span>
          <div>
            <p className="login-brand-name">Gurme Suresh Shetty</p>
            <p className="login-brand-sub">Admin Panel</p>
          </div>
        </div>

        <h1>Sign in</h1>
        <p className="login-subtitle">
          Access the grievance management dashboard.
        </p>

        {error && <p className="login-error">{error}</p>}

        <label className="login-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gurmesureshshetty.in"
            autoComplete="email"
            disabled={loading}
            required
          />
        </label>

        <label className="login-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            disabled={loading}
            required
          />
        </label>

        <button type="submit" className="login-submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Log in'}
        </button>
      </form>
    </div>
  )
}

export default Login
