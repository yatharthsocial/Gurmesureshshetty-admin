import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearToken, getAdminEmail } from '../lib/auth.js'
import './DashboardLayout.css'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/grievances', label: 'Grievances' },
]

function DashboardLayout() {
  const navigate = useNavigate()
  const adminEmail = getAdminEmail()

  const handleLogout = () => {
    clearToken()
    navigate('/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-brand-mark">GS</span>
          <div>
            <p className="admin-sidebar-brand-name">Gurme Suresh Shetty</p>
            <p className="admin-sidebar-brand-sub">Admin Panel</p>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div />
          <div className="admin-header-user">
            <span>{adminEmail || 'Admin'}</span>
            <button type="button" className="admin-logout-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
