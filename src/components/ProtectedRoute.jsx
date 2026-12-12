import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
export default function ProtectedRoute({ children, admin = false, allowAdmin = false }) {
  const { token, user } = useAuth()
  if (!token || !user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  if (!admin && !allowAdmin && user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}
