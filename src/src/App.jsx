import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import './App.css'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import { Login, Register } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Foods from './pages/Foods'
import Track from './pages/Track'
import Profile from './pages/Profile'
import { AdminDashboard, AdminFoods, AddFood } from './pages/Admin'

export default function App() {
    return <AuthProvider>
        <Routes>
            <Route path="/" element={<Landing />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} /><Route path="/foods" element={<ProtectedRoute><Foods /></ProtectedRoute>} /><Route path="/track" element={<ProtectedRoute><Track /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute admin><AdminDashboard /></ProtectedRoute>} /><Route path="/admin/foods" element={<ProtectedRoute admin><AdminFoods /></ProtectedRoute>} /><Route path="/admin/foods/new" element={<ProtectedRoute admin><AddFood /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/profile" element={<ProtectedRoute allowAdmin><Profile /></ProtectedRoute>} />
        </Routes>
    </AuthProvider>
}
