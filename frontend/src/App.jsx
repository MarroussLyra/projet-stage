import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/admin/Dashboard'
import ClientDashboard from './pages/client/Dashboard'
import ProjectDetail from './pages/ProjectDetail'

function PrivateRoute({ children, role }) {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" />
  if (role && user.role !== role) return <Navigate to="/" />
  return children
}

export default function App() {
  const { user } = useAuthStore()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/admin" element={
          <PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>
        }/>

        <Route path="/dashboard" element={
          <PrivateRoute role="client"><ClientDashboard /></PrivateRoute>
        }/>

        <Route path="/projects/:id" element={
          <PrivateRoute><ProjectDetail /></PrivateRoute>
        }/>

        <Route path="/" element={
          user?.role === 'admin'
            ? <Navigate to="/admin" />
            : user?.role === 'client'
            ? <Navigate to="/dashboard" />
            : <Navigate to="/login" />
        }/>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}