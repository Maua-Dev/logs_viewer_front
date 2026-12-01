import { FiLogOut } from 'react-icons/fi'
import { environments } from '@/utils/env/enviroments'
import { STAGE } from '@/utils/enums/stage'
import { getCurrentUser, logout } from '../auth/cognito-auth'

export function Navbar() {
  const user = getCurrentUser()

  return (
    <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-3">
      <div className="flex items-center gap-3">
        <img src="/logs.svg" alt="" className="size-7" />
        <h1 className="text-base font-semibold text-slate-100">
          Dev. Community · Logs
        </h1>
        <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-300">
          {environments.stage}
        </span>
      </div>

      {environments.stage !== STAGE.TEST && user && (
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <span className="hidden sm:inline">{user.name ?? user.email}</span>
          <button
            type="button"
            title="Sair"
            onClick={() => logout()}
            className="rounded-md p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <FiLogOut />
          </button>
        </div>
      )}
    </header>
  )
}
