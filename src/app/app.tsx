import { ReactNode } from 'react'
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes
} from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { environments } from '@/utils/env/enviroments'
import { STAGE } from '@/utils/enums/stage'
import { hasSession } from './auth/cognito-auth'
import { Navbar } from './components/navbar'
import { Login } from './pages/login'
import { Logs } from './pages/logs'

// STAGE=test (dev local com mocks): sem login, nenhuma chamada de rede
function RequireAuth({ children }: { children: ReactNode }) {
  if (environments.stage === STAGE.TEST || hasSession()) return <>{children}</>
  return <Navigate to="/login" replace />
}

export function App() {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <Logs />
            </RequireAuth>
          }
        />
        <Route path="*" element={<h1 className="p-6">Not Found</h1>} />
      </Routes>
    </Router>
  )
}
