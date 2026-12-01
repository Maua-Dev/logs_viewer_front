import { useMemo } from 'react'
import { FiRefreshCw, FiSearch } from 'react-icons/fi'
import { LambdaLogGroup } from '@/domain/entities/lambda-log-group'
import { Project } from '@/domain/entities/project'
import { LOG_LEVEL } from '@/utils/enums/log-level'
import { ENVIRONMENT } from '@/utils/enums/environment'
import { cn } from '../utils/cn'
import { TIME_RANGE_PRESETS, TimeRangeFilter } from '../utils/time-range'
import { SelectField } from './select-field'

export type LogFilters = {
  environment: ENVIRONMENT
  projectId: string
  logGroupName: string
  timeRange: TimeRangeFilter
  level: LOG_LEVEL | ''
  search: string
  limit: number
  live: boolean
}

type FiltersBarProps = {
  filters: LogFilters
  onChange: (filters: LogFilters) => void
  projects: Project[]
  lambdas: LambdaLogGroup[]
  isLoadingProjects: boolean
  isLoadingLambdas: boolean
  isFetching: boolean
  onRefresh: () => void
}

const inputClass =
  'rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-primary'

const LIMITS = [50, 100, 200, 500]

export function FiltersBar({
  filters,
  onChange,
  projects,
  lambdas,
  isLoadingProjects,
  isLoadingLambdas,
  isFetching,
  onRefresh
}: FiltersBarProps) {
  const update = (partial: Partial<LogFilters>) =>
    onChange({ ...filters, ...partial })

  // Lambdas agrupadas por repositório (ex: reservation_api · back)
  const lambdasByRepo = useMemo(() => {
    const groups = new Map<string, LambdaLogGroup[]>()
    lambdas.forEach((item) => {
      const key = item.componentRepo
        ? `${item.componentRepo} · ${item.componentKind}`
        : 'Sem repositório mapeado'
      groups.set(key, [...(groups.get(key) ?? []), item])
    })
    return Array.from(groups.entries())
  }, [lambdas])

  const selectedProject = projects.find(
    (project) => project.projectId === filters.projectId
  )

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="grid gap-3 md:grid-cols-3">
        <SelectField
          label="Ambiente"
          hint="Conta AWS de onde os logs vêm"
          value={filters.environment}
          onChange={(event) =>
            // projetos e Lambdas mudam de uma conta para outra: recomeça a seleção
            update({
              environment: event.target.value as ENVIRONMENT,
              projectId: '',
              logGroupName: ''
            })
          }
        >
          <option value={ENVIRONMENT.DEV}>DEV</option>
          <option value={ENVIRONMENT.HML}>HML</option>
          <option value={ENVIRONMENT.PRD}>PRD</option>
        </SelectField>

        <SelectField
          label="Projeto"
          hint="A aplicação (ex: Reservation, Dev Médias)"
          value={filters.projectId}
          disabled={isLoadingProjects}
          onChange={(event) =>
            update({ projectId: event.target.value, logGroupName: '' })
          }
        >
          <option value="">
            {isLoadingProjects ? 'Carregando…' : 'Selecione um projeto'}
          </option>
          {projects.map((project) => (
            <option key={project.projectId} value={project.projectId}>
              {project.name} · {project.lambdasCount} Lambdas
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Lambda"
          hint="Uma rota/módulo do projeto, ou todas juntas"
          value={filters.logGroupName}
          disabled={!filters.projectId || isLoadingLambdas}
          onChange={(event) => update({ logGroupName: event.target.value })}
        >
          <option value="">Todas as Lambdas do projeto</option>
          {lambdasByRepo.map(([group, items]) => (
            <optgroup key={group} label={group}>
              {items.map((item) => (
                <option key={item.logGroupName} value={item.logGroupName}>
                  {item.module}
                  {item.stage ? ` (${item.stage})` : ''}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <SelectField
          label="Período"
          hint="Janela de tempo dos logs"
          value={filters.timeRange.preset}
          onChange={(event) =>
            update({
              timeRange: {
                ...filters.timeRange,
                preset: event.target.value as TimeRangeFilter['preset']
              }
            })
          }
        >
          {TIME_RANGE_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
          <option value="custom">Personalizado…</option>
        </SelectField>

        <SelectField
          label="Nível"
          hint="Filtra por gravidade (erros, avisos…)"
          value={filters.level}
          onChange={(event) =>
            update({ level: event.target.value as LogFilters['level'] })
          }
        >
          <option value="">Todos</option>
          <option value={LOG_LEVEL.ERROR}>Erro</option>
          <option value={LOG_LEVEL.WARNING}>Aviso</option>
          <option value={LOG_LEVEL.INFO}>Info</option>
          <option value={LOG_LEVEL.DEBUG}>Debug</option>
          <option value={LOG_LEVEL.PLATFORM}>
            Plataforma (START/END/REPORT)
          </option>
        </SelectField>

        <SelectField
          label="Linhas por página"
          value={filters.limit}
          onChange={(event) => update({ limit: Number(event.target.value) })}
        >
          {LIMITS.map((limit) => (
            <option key={limit} value={limit}>
              {limit}
            </option>
          ))}
        </SelectField>
      </div>

      {filters.timeRange.preset === 'custom' && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
            De
            <input
              type="datetime-local"
              step={1}
              className={inputClass}
              value={filters.timeRange.customStart}
              onChange={(event) =>
                update({
                  timeRange: {
                    ...filters.timeRange,
                    customStart: event.target.value
                  }
                })
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
            Até (vazio = agora)
            <input
              type="datetime-local"
              step={1}
              className={inputClass}
              value={filters.timeRange.customEnd}
              onChange={(event) =>
                update({
                  timeRange: {
                    ...filters.timeRange,
                    customEnd: event.target.value
                  }
                })
              }
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-xs font-medium text-slate-400">
          Buscar no texto ou request id
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              placeholder="ex: Court not found"
              className={cn(inputClass, 'w-full pl-9')}
              value={filters.search}
              onChange={(event) => update({ search: event.target.value })}
            />
          </div>
        </label>

        <label className="flex items-center gap-2 pb-2 text-sm text-slate-300">
          <input
            type="checkbox"
            className="size-4 accent-blue-primary"
            checked={filters.live}
            onChange={(event) => update({ live: event.target.checked })}
          />
          Atualizar a cada 10s
        </label>

        <button
          type="button"
          onClick={onRefresh}
          disabled={!filters.projectId}
          className="flex items-center gap-2 rounded-md bg-blue-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-secondary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FiRefreshCw className={cn(isFetching && 'animate-spin')} />
          Atualizar
        </button>
      </div>

      {selectedProject && selectedProject.components.length > 0 && (
        <p className="text-xs text-slate-500">
          Repositórios do projeto:{' '}
          {selectedProject.components
            .map((component) => `${component.repo} (${component.kind})`)
            .join(' · ')}
        </p>
      )}
    </section>
  )
}
