import { ReactNode, SelectHTMLAttributes } from 'react'
import { cn } from '../utils/cn'

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  // explicação curta mostrada abaixo do campo
  hint?: string
  children: ReactNode
}

export function SelectField({
  label,
  hint,
  children,
  className,
  ...props
}: SelectFieldProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-400">
      {label}
      <select
        {...props}
        className={cn(
          'rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-primary disabled:opacity-50',
          className
        )}
      >
        {children}
      </select>
      {hint && (
        <span className="text-[11px] font-normal text-slate-500">{hint}</span>
      )}
    </label>
  )
}
