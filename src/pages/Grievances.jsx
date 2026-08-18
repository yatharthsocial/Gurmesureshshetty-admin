import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch, UnauthorizedError } from '../lib/api.js'
import { clearToken } from '../lib/auth.js'
import { PANCHAYATS, ISSUE_TYPES, STATUS_OPTIONS, STATUS_LABELS } from '../lib/constants.js'
import './Grievances.css'

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Grievances() {
  const navigate = useNavigate()

  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [panchayat, setPanchayat] = useState('')
  const [issueType, setIssueType] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // debounce the search box so we don't fire a request on every keystroke
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQ(q), 400)
    return () => clearTimeout(id)
  }, [q])

  // changing any filter should jump back to page 1
  useEffect(() => {
    setPage(1)
  }, [debouncedQ, panchayat, issueType, status, from, to])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams()
        if (debouncedQ) params.set('q', debouncedQ)
        if (panchayat) params.set('panchayat', panchayat)
        if (issueType) params.set('issueType', issueType)
        if (status) params.set('status', status)
        if (from) params.set('from', from)
        if (to) params.set('to', to)
        params.set('page', String(page))

        const res = await apiFetch(`/api/admin/grievances?${params.toString()}`)
        if (!cancelled) setResult(res)
      } catch (err) {
        if (cancelled) return
        if (err instanceof UnauthorizedError) {
          clearToken()
          navigate('/login', { replace: true })
          return
        }
        setError('Could not load grievances. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [debouncedQ, panchayat, issueType, status, from, to, page, navigate])

  const clearFilters = () => {
    setQ('')
    setPanchayat('')
    setIssueType('')
    setStatus('')
    setFrom('')
    setTo('')
  }

  const hasFilters = q || panchayat || issueType || status || from || to
  const pagination = result?.pagination
  const rows = result?.data || []

  return (
    <div className="grievances-page">
      <div className="dashboard-heading">
        <h1>Grievances</h1>
        <p>Search and filter all citizen grievances submitted through the website.</p>
      </div>

      <div className="grievances-filters">
        <input
          type="text"
          className="grievances-search"
          placeholder="Search by name or phone..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <select value={panchayat} onChange={(e) => setPanchayat(e.target.value)}>
          <option value="">All panchayats</option>
          {PANCHAYATS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select value={issueType} onChange={(e) => setIssueType(e.target.value)}>
          <option value="">All issue types</option>
          {ISSUE_TYPES.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="grievances-date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="From date"
        />
        <input
          type="date"
          className="grievances-date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          aria-label="To date"
        />

        {hasFilters && (
          <button type="button" className="grievances-clear-btn" onClick={clearFilters}>
            Clear
          </button>
        )}
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {loading ? (
        <div className="dashboard-placeholder">
          <p>Loading grievances...</p>
        </div>
      ) : rows.length === 0 ? (
        !error && (
          <div className="dashboard-placeholder">
            <p>
              {hasFilters
                ? 'No grievances match these filters.'
                : 'No grievances submitted yet.'}
            </p>
          </div>
        )
      ) : (
        <>
          <div className="recent-table-wrap">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Panchayat</th>
                  <th>Issue Type</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => (
                  <tr
                    key={g.id}
                    className="grievance-row"
                    onClick={() => navigate(`/grievances/${g.id}`)}
                  >
                    <td>
                      {g.imageUrl ? (
                        <img className="grievance-thumb" src={g.imageUrl} alt="" />
                      ) : (
                        <span className="grievance-thumb-empty">—</span>
                      )}
                    </td>
                    <td>{g.name}</td>
                    <td>{g.phone}</td>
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

          {pagination && (
            <div className="grievances-pagination">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Grievances
