import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Activity, ArrowUpRight, Globe2, Menu, Moon, MessageCircle, Phone, ShieldCheck, Sun, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { whatsappLink } from '@/lib/utils'
import { OrganizationSchema } from '@/components/PageMeta'

export function Brand({ compact = false }) {
  const { site, lang } = useApp()
  const name = lang === 'ar' ? site.companyNameAr : site.companyNameEn
  return <Link to="/" className="group inline-flex items-center gap-3">
    {site.logoImage ? <img src={site.logoImage} alt={name} className="h-11 w-11 rounded-xl object-contain" /> : <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-800 text-white shadow-lg shadow-sky-900/15"><Activity size={23} strokeWidth={2.3} /></span>}
    {!compact && <span className="flex min-w-0 flex-col">
      <span className="max-w-52 truncate text-sm font-extrabold leading-5 text-slate-900 dark:text-white">{name}</span>
      <span className="max-w-52 truncate text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400">{lang === 'ar' ? site.taglineAr : site.taglineEn}</span>
    </span>}
  </Link>
}

function ThemeLanguageControls() {
  const { lang, setLang, theme, setTheme } = useApp()
  return <div className="flex items-center gap-1.5">
    <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </Button>
    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
      <Globe2 size={15} /> {lang === 'ar' ? 'EN' : 'عربي'}
    </Button>
  </div>
}

export function SiteLayout() {
  const { lang, t, site } = useApp()
  const [open, setOpen] = useState(false)
  const navItems = [
    ['/', t('home')], ['/about', t('about')], ['/products', t('products')], ['/industries', t('industries')], ['/contact', t('contact')],
  ]
  const close = () => setOpen(false)
  const whatsapp = whatsappLink(site.whatsapp, lang === 'ar' ? 'مرحباً، أود الاستفسار عن التوريدات الطبية.' : 'Hello, I would like to ask about medical supplies.')

  return <div className="min-h-screen bg-white text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
    <OrganizationSchema />
    <div className="hidden border-b border-slate-100 bg-slate-50/80 dark:border-slate-900 dark:bg-slate-900/60 md:block">
      <div className="container-shell flex h-9 items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
        <span>{lang === 'ar' ? 'توريدات طبية للمستشفيات والعيادات والمؤسسات الصحية' : 'Medical supply for hospitals, clinics and healthcare organizations'}</span>
        <div className="flex items-center gap-5">
          {site.phone && <a href={`tel:${site.phone}`} className="inline-flex items-center gap-1.5 hover:text-sky-700"><Phone size={12} />{site.phone}</a>}
          {site.email && <a href={`mailto:${site.email}`} className="hover:text-sky-700">{site.email}</a>}
        </div>
      </div>
    </div>

    <header className="sticky top-0 z-40 border-b border-slate-100/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
      <div className="container-shell flex h-[76px] items-center justify-between gap-4">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${isActive ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'}`}>{label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeLanguageControls />
          <Button asChild size="sm" className="h-10 px-4">
            <Link to="/quote">{t('requestQuote')} <ArrowUpRight size={15} /></Link>
          </Button>
        </div>
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeLanguageControls />
          <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-xl dark:border-slate-800 dark:bg-slate-950 lg:hidden">
        <nav className="container-shell grid gap-1">
          {navItems.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={close} className={({ isActive }) => `rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900'}`}>{label}</NavLink>)}
          <Button asChild className="mt-2"><Link to="/quote" onClick={close}>{t('requestQuote')}</Link></Button>
        </nav>
      </div>}
    </header>

    <main><Outlet /></main>

    <footer className="mt-20 bg-slate-950 text-slate-300">
      <div className="container-shell grid gap-12 py-14 md:grid-cols-[1.4fr_0.8fr_1fr]">
        <div>
          <div className="mb-5"><Brand /></div>
          <p className="max-w-sm text-sm leading-7 text-slate-400">{lang === 'ar' ? (site.footerNoteAr || t('footerText')) : (site.footerNoteEn || t('footerText'))}</p>
          <div className="mt-6 flex gap-2">
            {site.facebook && <a aria-label="Facebook" href={site.facebook} target="_blank" rel="noreferrer" className="social-link">f</a>}
            {site.instagram && <a aria-label="Instagram" href={site.instagram} target="_blank" rel="noreferrer" className="social-link">ig</a>}
            {site.linkedin && <a aria-label="LinkedIn" href={site.linkedin} target="_blank" rel="noreferrer" className="social-link">in</a>}
          </div>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-bold text-white">{t('quickLinks')}</h3>
          <div className="grid gap-3 text-sm text-slate-400">
            <Link className="hover:text-sky-300" to="/about">{t('about')}</Link>
            <Link className="hover:text-sky-300" to="/products">{t('products')}</Link>
            <Link className="hover:text-sky-300" to="/industries">{t('industries')}</Link>
            <Link className="hover:text-sky-300" to="/quote">{t('quote')}</Link>
            <Link className="hover:text-sky-300" to="/contact">{t('contact')}</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-bold text-white">{t('contactDetails')}</h3>
          <div className="grid gap-3 text-sm leading-6 text-slate-400">
            {site.phone && <a href={`tel:${site.phone}`} className="hover:text-sky-300">{site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`} className="break-all hover:text-sky-300">{site.email}</a>}
            {(lang === 'ar' ? site.addressAr : site.addressEn) && <span>{lang === 'ar' ? site.addressAr : site.addressEn}</span>}
            {(lang === 'ar' ? site.workingHoursAr : site.workingHoursEn) && <span>{lang === 'ar' ? site.workingHoursAr : site.workingHoursEn}</span>}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {lang === 'ar' ? site.companyNameAr : site.companyNameEn}. {t('rights')}</span>
          <Link to="/admin/login" className="hover:text-slate-300">{lang === 'ar' ? 'دخول الإدارة' : 'Admin'}</Link>
        </div>
      </div>
    </footer>

    {site.whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-900/25 transition hover:-translate-y-1 hover:bg-emerald-600" style={{ [lang === 'ar' ? 'left' : 'right']: '22px' }}>
      <MessageCircle size={24} />
    </a>}
  </div>
}
