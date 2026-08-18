import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiFetch, UnauthorizedError } from '../lib/api.js'
import { clearToken } from '../lib/auth.js'
import { STATUS_OPTIONS } from '../lib/constants.js'
import './GrievanceDetail.css'

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
  })
}

function GrievanceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [grievance, setGrievance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)
  const [statusError, setStatusError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      setNotFound(false)
      try {
        const result = await apiFetch(`/api/admin/grievances/${id}`)
        if (!cancelled) setGrievance(result)
      } catch (err) {
        if (cancelled) return
        if (err instanceof UnauthorizedError) {
          clearToken()
          navigate('/login', { replace: true })
          return
        }
        if (err.status === 404) {
          setNotFound(true)
        } else {
          setError('Could not load this grievance. Please try again.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, navigate])

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value
    if (!grievance || newStatus === grievance.status) return

    setStatusSaving(true)
    setStatusError('')
    try {
      const updated = await apiFetch(`/api/admin/grievances/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      setGrievance(updated)
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        clearToken()
        navigate('/login', { replace: true })
        return
      }
      setStatusError('Could not update status. Please try again.')
    } finally {
      setStatusSaving(false)
    }
  }

  return (
    <div className="grievance-detail-page">
      <Link to="/grievances" className="grievance-back-link">
        &larr; Back to Grievances
      </Link>

      {loading && (
        <div className="dashboard-placeholder">
          <p>Loading grievance...</p>
        </div>
      )}

      {!loading && error && <div className="dashboard-error">{error}</div>}

      {!loading && notFound && (
        <div className="dashboard-placeholder">
          <p>This grievance could not be found. It may have been removed.</p>
        </div>
      )}

      {!loading && !error && !notFound && grievance && (
        <div className="grievance-detail-card">
          <div className="grievance-detail-header">
            <div>
              <h1>{grievance.name}</h1>
              <p className="grievance-detail-sub">
                Submitted {formatDate(grievance.createdAt)}
              </p>
            </div>
            <div className="grievance-status-control">
              <select
                className={`status-select status-${grievance.status}`}
                value={grievance.status}
                onChange={handleStatusChange}
                disabled={statusSaving}
                aria-label="Grievance status"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {statusSaving && (
                <span className="grievance-status-saving">Saving...</span>
              )}
            </div>
          </div>

          {statusError && <div className="dashboard-error">{statusError}</div>}

          <div className="grievance-detail-grid">
            <div>
              <span className="grievance-detail-label">Phone</span>
              <p>{grievance.phone}</p>
            </div>
            <div>
              <span className="grievance-detail-label">Panchayat</span>
              <p>{grievance.panchayat}</p>
            </div>
            <div>
              <span className="grievance-detail-label">Issue Type</span>
              <p>{grievance.issueType}</p>
            </div>
          </div>

          <div className="grievance-detail-section">
            <span className="grievance-detail-label">Details</span>
            <p className="grievance-detail-text">{grievance.details}</p>
          </div>

          <div className="grievance-detail-section">
            <span className="grievance-detail-label">Photo</span>
            {grievance.imageUrl ? (
              <a href={grievance.imageUrl} target="_blank" rel="noopener noreferrer">
                <img
                  className="grievance-detail-photo"
                  src={grievance.imageUrl}
                  alt="Submitted by citizen"
                />
              </a>
            ) : (
              <div className="grievance-no-photo">No photo submitted</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default GrievanceDetail
