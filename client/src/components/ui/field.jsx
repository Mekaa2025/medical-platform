export function Field({ label, hint, required, children, className = '' }) {
  return <label className={`block space-y-2 ${className}`}>
    <span className="flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{label}{required && <span className="text-rose-500">*</span>}</span>
    {children}
    {hint && <span className="block text-xs text-slate-400">{hint}</span>}
  </label>
}
