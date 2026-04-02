import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import AuthPage from "@/pages/AuthPage"
import Dashboard from "@/pages/Dashboard"
import Editor from "@/pages/Editor"
import Player from "@/pages/Player"

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">Loading...</p>
      </div>
    )
  }

  return user ? children : <Navigate to="/auth" replace />
}

export default function App() {
  const { user, loading } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/auth"
          element={
            loading ? null : user ? <Navigate to="/dashboard" replace /> : <AuthPage />
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/editor/:id"
          element={
            <ProtectedRoute>
              <Editor />
            </ProtectedRoute>
          }
        />
        <Route path="/play/:id" element={<Player />} />
        <Route
          path="*"
          element={<Navigate to={user ? "/dashboard" : "/auth"} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}