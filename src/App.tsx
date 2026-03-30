import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'

type AppView = 'login' | 'dashboard'

function App() {
  const [view, setView] = useState<AppView>('login')
  const [username, setUsername] = useState('')

  const handleLoginSuccess = (user: string) => {
    setUsername(user)
    setView('dashboard')
  }

  const handleLogout = () => {
    setUsername('')
    setView('login')
  }

  return (
    <>
      {view === 'login' ? (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Dashboard username={username} onLogout={handleLogout} />
      )}
    </>
  )
}

export default App
