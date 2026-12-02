import { cn } from '@/lib/utils'

export function Card({ className, ...props }) {
  return <div className={cn('rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900', className)} {...props} />
}
export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 p-6', className)} {...props} />
}
export function CardTitle({ className, ...props }) {
  return <h3 className={cn('text-lg font-bold tracking-tight text-slate-900 dark:text-white', className)} {...props} />
}
export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm leading-6 text-slate-500 dark:text-slate-400', className)} {...props} />
}
export function CardContent({ className, ...props }) {
  return <div className={cn('p-6 pt-0', className)} {...props} />
}
