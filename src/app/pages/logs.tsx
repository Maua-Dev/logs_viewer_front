import { useEffect, useMemo, useState } from 'react'
import { AxiosError } from 'axios'
import { FiltersBar, LogFilters } from '../components/filters-bar'
import { LogsTable } from '../components/logs-table'
import { useDebouncedValue } from '../hooks/use-debounced-value'
import { useLogs } from '../hooks/use-logs'
import { useProjectLambdas } from '../hooks/use-project-lambdas'
import { useProjects } from '../hooks/use-projects'
import { ENVIRONMENT } from '@/utils/enums/environment'
import { DEFAULT_TIME_RANGE, resolveTimeRange } from '../utils/time-range'

const LIVE_INTERVAL_MS = 10_000

const INITIAL_FILTERS: LogFilters = {
  environment: ENVIRONMENT.PRD,
  projectId: '',
  logGroupName: '',
  timeRange: DEFAULT_TIME_RANGE,
  level: '',
  search: '',
  limit: 100,
  live: false
}

function describeError(error: unknown): string {
  const status = (error as AxiosError)?.response?.status
  if (status === 401 || status === 403) {
    return 'Sua sessão não é válida para ver os logs. Saia e entre novamente.'
  }
  if (status === 404) {
    return 'Projeto ou Lambda não encontrados. Atualize a página e escolha novamente.'
  }
  if (status === 400) {
    return 'Filtros inválidos. Revise o período e os demais campos.'
  }
  return 'Não foi possível carregar os logs. Tente novamente em instantes.'
}

export function Logs() {
  const [filters, setFilters] = useState<LogFilters>(INITIAL_FILTERS)
  // muda a cada "Atualizar" (ou a cada 10s no modo ao vivo) para recalcular presets como "últimos 15 min"
  const [refreshedAt, setRefreshedAt] = useState(() => Date.now())
  const debouncedSearch = useDebouncedValue(filters.search.trim())

  const projects = useProjects(filters.environment)
  const lambdas = useProjectLambdas(filters.environment, filters.projectId)

  const range = useMemo(
    () => resolveTimeRange(filters.timeRange, refreshedAt),
    [filters.timeRange, refreshedAt]
  )

  const logs = useLogs({
    environment: filters.environment,
    projectId: filters.projectId,
    logGroupName: filters.logGroupName,
    range,
    filter: debouncedSearch,
    level: filters.level,
    limit: filters.limit
  })

  useEffect(() => {
    if (!filters.live) return
    const interval = setInterval(
      () => setRefreshedAt(Date.now()),
      LIVE_INTERVAL_MS
    )
    return () => clearInterval(interval)
  }, [filters.live])

  const events = useMemo(
    () => logs.data?.pages.flatMap((page) => page.events) ?? [],
    [logs.data]
  )
  const truncated = logs.data?.pages.some((page) => page.truncated) ?? false

  const lambdaLabels = useMemo(
    () =>
      Object.fromEntries(
        (lambdas.data ?? []).map((item) => [
          item.logGroupName,
          item.componentRepo
            ? `${item.module} · ${item.componentRepo}`
            : item.module
        ])
      ),
    [lambdas.data]
  )

  const needsCustomRange =
    filters.timeRange.preset === 'custom' && !filters.timeRange.customStart

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6">
      <FiltersBar
        filters={filters}
        onChange={setFilters}
        projects={projects.data ?? []}
        lambdas={lambdas.data ?? []}
        isLoadingProjects={projects.isLoading}
        isLoadingLambdas={lambdas.isLoading}
        isFetching={logs.isFetching}
        onRefresh={() => setRefreshedAt(Date.now())}
      />

      {projects.isError ? (
        <div className="rounded-xl border border-red-900/60 bg-red-950/30 p-6 text-sm text-red-300">
          {describeError(projects.error)}
        </div>
      ) : !filters.projectId ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-12 text-center text-sm text-slate-500">
          Selecione um projeto para ver os logs das Lambdas dele.
        </div>
      ) : needsCustomRange ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-12 text-center text-sm text-slate-500">
          Informe a data inicial do período personalizado.
        </div>
      ) : (
        <LogsTable
          events={events}
          showLambda={!filters.logGroupName}
          lambdaLabels={lambdaLabels}
          isLoading={logs.isLoading}
          errorMessage={logs.isError ? describeError(logs.error) : null}
          hasNextPage={!!logs.hasNextPage}
          isFetchingNextPage={logs.isFetchingNextPage}
          truncated={truncated}
          onLoadMore={() => logs.fetchNextPage()}
          onSelectRequestId={(requestId) =>
            setFilters((current) => ({ ...current, search: requestId }))
          }
        />
      )}
    </main>
  )
}
