import { Navigate, Outlet } from 'react-router-dom'
import { isAuthenticated } from '../lib/auth.js'

// Keeps an already-logged-in admin from seeing the login form again
function PublicOnlyRoute() {
  return isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Outlet />
}

export default PublicOnlyRoute
