import { useMemo, useState } from 'react'
import { LogEvent } from '@/domain/entities/log-event'
import { cn } from '../utils/cn'
import { formatLogTimestamp } from '../utils/format-date'
import { LevelBadge } from './level-badge'

type LogsTableProps = {
  events: LogEvent[]
  // busca por projeto inteiro: mostra de qual Lambda veio cada linha
  showLambda: boolean
  lambdaLabels: Record<string, { module: string; repo: string | null }>
  isLoading: boolean
  errorMessage: string | null
  hasNextPage: boolean
  isFetchingNextPage: boolean
  truncated: boolean
  onLoadMore: () => void
  onSelectRequestId: (requestId: string) => void
}

export function LogsTable({
  events,
  showLambda,
  lambdaLabels,
  isLoading,
  errorMessage,
  hasNextPage,
  isFetchingNextPage,
  truncated,
  onLoadMore,
  onSelectRequestId
}: LogsTableProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  // mais recentes primeiro
  const sorted = useMemo(
    () => [...events].sort((a, b) => b.timestamp - a.timestamp),
    [events]
  )

  const toggle = (eventId: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (!next.delete(eventId)) next.add(eventId)
      return next
    })

  if (errorMessage) {
    return (
      <div className="rounded-xl border border-red-900/60 bg-red-950/30 p-6 text-sm text-red-300">
        {errorMessage}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-800 p-10 text-center text-sm text-slate-400">
        Carregando logs…
      </div>
    )
  }

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 p-10 text-center text-sm text-slate-400">
        Nenhum log encontrado para os filtros selecionados.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] table-fixed text-left text-sm">
          <thead className="bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="w-44 px-3 py-2 font-medium">Horário</th>
              <th className="w-28 px-3 py-2 font-medium">Nível</th>
              {showLambda && (
                <th className="w-64 px-3 py-2 font-medium">Lambda</th>
              )}
              <th className="w-72 px-3 py-2 font-medium">Request ID</th>
              <th className="px-3 py-2 font-medium">Mensagem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {sorted.map((event) => {
              const isOpen = expanded.has(event.eventId)
              return (
                <tr
                  key={`${event.logGroupName}-${event.eventId}`}
                  className={cn(
                    'cursor-pointer align-top hover:bg-slate-900/70',
                    event.level === 'ERROR' && 'bg-red-950/20'
                  )}
                  onClick={() => toggle(event.eventId)}
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-slate-400">
                    {formatLogTimestamp(event.timestamp)}
                  </td>
                  <td className="px-3 py-2">
                    <LevelBadge level={event.level} />
                  </td>
                  {showLambda && (
                    <td
                      className="break-all px-3 py-2 text-xs"
                      title={event.logGroupName ?? undefined}
                    >
                      {event.logGroupName &&
                      lambdaLabels[event.logGroupName] ? (
                        <>
                          <span className="block font-medium text-slate-100">
                            {lambdaLabels[event.logGroupName].module}
                          </span>
                          {lambdaLabels[event.logGroupName].repo && (
                            <span className="block text-[11px] text-slate-500">
                              {lambdaLabels[event.logGroupName].repo}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-300">
                          {event.logGroupName}
                        </span>
                      )}
                    </td>
                  )}
                  <td className="truncate px-3 py-2 font-mono text-xs">
                    {event.requestId ? (
                      <button
                        type="button"
                        title="Filtrar por este request id"
                        className="truncate text-sky-400 hover:underline"
                        onClick={(clickEvent) => {
                          clickEvent.stopPropagation()
                          onSelectRequestId(event.requestId as string)
                        }}
                      >
                        {event.requestId}
                      </button>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td
                    className={cn(
                      'px-3 py-2 font-mono text-xs text-slate-200',
                      isOpen ? 'whitespace-pre-wrap break-words' : 'truncate'
                    )}
                  >
                    {event.message}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400">
        <span>
          {sorted.length} {sorted.length === 1 ? 'linha' : 'linhas'}
          {truncated &&
            ' · resultado cortado (muitas Lambdas ou eventos): escolha uma Lambda ou reduza o período'}
        </span>
        {hasNextPage && (
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            className="rounded-md border border-slate-700 px-3 py-1 text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isFetchingNextPage
              ? 'Carregando…'
              : 'Carregar mais (eventos mais recentes do período)'}
          </button>
        )}
      </div>
    </div>
  )
}
