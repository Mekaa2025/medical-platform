export function SectionHeading({ eyebrow, title, description, align = 'center', light = false }) {
  return (
    <div className={`mb-10 max-w-2xl ${align === 'center' ? 'mx-auto text-center' : 'text-start'}`}>
      {eyebrow && <div className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${light ? 'bg-white/15 text-sky-50' : 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300'}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{eyebrow}</div>}
      <h2 className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${light ? 'text-white' : 'text-slate-950 dark:text-white'}`}>{title}</h2>
      {description && <p className={`mt-4 text-base leading-8 ${light ? 'text-sky-100/85' : 'text-slate-500 dark:text-slate-400'}`}>{description}</p>}
    </div>
  )
}
