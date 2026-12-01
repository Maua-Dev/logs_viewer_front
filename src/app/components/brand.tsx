import logoDevWhite from '../assets/logo_dev_white.png'
import { cn } from '../utils/cn'

type BrandProps = {
  size?: 'sm' | 'lg'
  className?: string
}

/** Marca do site: logo da Dev. Community + wordmark "DevWatch" (fonte Space Grotesk). */
export function Brand({ size = 'sm', className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img
        src={logoDevWhite}
        alt=""
        draggable={false}
        className={size === 'lg' ? 'h-14' : 'h-8'}
      />
      <span
        className={cn(
          'font-brand font-bold leading-none tracking-tight',
          size === 'lg' ? 'text-5xl' : 'text-2xl'
        )}
      >
        <span className="text-slate-100">Dev</span>
        <span className="bg-gradient-to-r from-sky-400 to-red-500 bg-clip-text text-transparent">
          Watch
        </span>
      </span>
    </div>
  )
}
