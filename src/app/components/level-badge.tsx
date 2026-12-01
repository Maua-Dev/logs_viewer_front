import { LOG_LEVEL } from '@/utils/enums/log-level'
import { cn } from '../utils/cn'

const STYLES: Record<LOG_LEVEL, string> = {
  ERROR: 'bg-red-500/15 text-red-300 ring-red-500/30',
  WARNING: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  INFO: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  DEBUG: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
  PLATFORM: 'bg-violet-500/15 text-violet-300 ring-violet-500/30'
}

export function LevelBadge({ level }: { level: LOG_LEVEL }) {
  return (
    <span
      className={cn(
        'inline-block rounded px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
        STYLES[level]
      )}
    >
      {level}
    </span>
  )
}
