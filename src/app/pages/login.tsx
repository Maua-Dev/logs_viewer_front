import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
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
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <img src="/logs.svg" alt="" className="size-14" />
      <div>
        <h2 className="text-2xl font-semibold text-slate-100">
          Logs das aplicações
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Entre com sua conta da Dev. Community para ver os logs do CloudWatch.
        </p>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="button"
        disabled={isLoading}
        onClick={() => startLogin()}
        className="rounded-md bg-blue-primary px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-secondary disabled:opacity-50"
      >
        {isLoading ? 'Entrando…' : 'Entrar'}
      </button>
    </main>
  )
}
