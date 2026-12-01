import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import background from '../assets/background_login.png'
import logoDev from '../assets/logo_dev.png'
import { finishLogin, hasSession, startLogin } from '../auth/cognito-auth'

export function Login() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // volta do Hosted UI: /login?code=...&state=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const state = params.get('state')
    const providerError = params.get('error')

    if (providerError) {
      setError('Não foi possível entrar. Tente novamente.')
      return
    }
    if (!code) return

    // tira o code da URL antes de trocar (ele só vale uma vez)
    window.history.replaceState({}, document.title, window.location.pathname)
    setIsLoading(true)
    finishLogin(code, state)
      .then(() => navigate('/', { replace: true }))
      .catch(() => {
        setError('Falha na autenticação. Tente novamente.')
        setIsLoading(false)
      })
  }, [navigate])

  if (!isLoading && hasSession() && !error) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="relative flex min-h-[calc(100vh-57px)] items-center justify-center overflow-hidden bg-white px-4">
      <img
        src={background}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 rounded-xl bg-white/95 px-8 py-10 text-center shadow-[1px_1px_0px_9px_rgba(176,173,173,0.55)]">
        <img src={logoDev} alt="Dev. Community" className="h-16" />
        <h2 className="font-brand text-5xl font-bold leading-none tracking-tight text-slate-900">
          Dev
          <span className="bg-gradient-to-r from-blue-primary to-red-600 bg-clip-text text-transparent">
            Watch
          </span>
        </h2>
        <p className="text-sm text-slate-600">
          Os logs das aplicações da Dev. Community num só lugar. Entre com a sua
          conta para continuar.
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="button"
          disabled={isLoading}
          onClick={() => startLogin()}
          className="w-full rounded-md bg-blue-primary px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-secondary disabled:opacity-50"
        >
          {isLoading ? 'Entrando…' : 'Entrar'}
        </button>
      </div>
    </main>
  )
}
