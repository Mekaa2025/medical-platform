import { cn } from '@/lib/utils'

const styles = {
  default: 'bg-sky-50 text-sky-800 ring-sky-700/10 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-400/20',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-950/50 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-950/50 dark:text-amber-300',
  muted: 'bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-slate-800 dark:text-slate-300',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-950/50 dark:text-rose-300',
}

export function Badge({ className, variant = 'default', ...props }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', styles[variant] || styles.default, className)} {...props} />
}
