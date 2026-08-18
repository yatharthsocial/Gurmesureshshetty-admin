import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch, UnauthorizedError } from '../lib/api.js'
import { clearToken } from '../lib/auth.js'
import './Dashboard.css'

const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Dashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const result = await apiFetch('/api/admin/dashboard')
        if (!cancelled) setData(result)
      } catch (err) {
        if (cancelled) return
        if (err instanceof UnauthorizedError) {
          clearToken()
          navigate('/login', { replace: true })
          return
        }
        setError('Could not load dashboard data. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [navigate])

  const summaryCards = [
    { label: 'Total Grievances', value: data?.total },
    { label: 'New', value: data?.new },
    { label: 'In Progress', value: data?.inProgress },
    { label: 'Resolved', value: data?.resolved },
  ]

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Overview of citizen grievances submitted through the website.</p>
      </div>

      <div className="dashboard-summary-grid">
        {summaryCards.map((card) => (
          <div className="summary-card" key={card.label}>
            <p className="summary-card-value">
              {loading ? '…' : (card.value ?? '--')}
            </p>
            <p className="summary-card-label">{card.label}</p>
          </div>
        ))}
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {loading ? (
        <div className="dashboard-placeholder">
          <p>Loading recent grievances...</p>
        </div>
      ) : data && data.recent.length > 0 ? (
        <div className="recent-section">
          <h2>Recent Submissions</h2>
          <div className="recent-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Panchayat</th>
                  <th>Issue Type</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((g) => (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    <td>{g.panchayat}</td>
                    <td>{g.issueType}</td>
                    <td>
                      <span className={`status-pill status-${g.status}`}>
                        {STATUS_LABELS[g.status] || g.status}
                      </span>
                    </td>
                    <td>{formatDate(g.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        !error && (
          <div className="dashboard-placeholder">
            <p>No grievances submitted yet.</p>
          </div>
        )
      )}
    </div>
  )
}

export default Dashboard
