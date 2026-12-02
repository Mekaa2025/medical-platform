import { Activity, Building2, ClipboardList, Hospital, Microscope, Stethoscope, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '@/components/ui/section-heading'
import { PageMeta } from '@/components/PageMeta'

export default function Industries() {
  const { lang, t, site } = useApp()
  const sectors = [
    { icon: Hospital, title: lang === 'ar' ? 'المستشفيات الحكومية والخاصة' : 'Public & Private Hospitals', body: t('hospitalsDesc') },
    { icon: Stethoscope, title: lang === 'ar' ? 'العيادات الطبية' : 'Medical Clinics', body: t('clinicsDesc') },
    { icon: Building2, title: lang === 'ar' ? 'المراكز والمجمعات الطبية' : 'Medical Centers & Complexes', body: t('centersDesc') },
    { icon: Microscope, title: lang === 'ar' ? 'المعامل ومراكز التحاليل' : 'Laboratories & Diagnostic Centers', body: t('labsDesc') },
    { icon: Truck, title: lang === 'ar' ? 'شركات ومؤسسات التوريدات الطبية' : 'Medical Supply Companies', body: t('companiesDesc') },
    { icon: Activity, title: lang === 'ar' ? 'مراكز الأشعة والتخصصات' : 'Imaging & Specialized Centers', body: lang === 'ar' ? 'مناقشة احتياجات التجهيزات والمستهلكات وفق طبيعة الخدمة والتخصص.' : 'Discussing equipment and consumable requirements according to each service and specialty.' },
  ]
  return <>
    <PageMeta title={t('industries')} description={t('industriesSubtitle')} />
    <section className="hero-grid py-16 sm:py-20"><div className="container-shell"><div className="mb-3 text-xs font-bold tracking-widest text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'القطاعات التي نخدمها' : 'INDUSTRIES WE SERVE'}</div><h1 className="max-w-3xl text-4xl font-black leading-tight text-slate-950 sm:text-5xl dark:text-white">{t('industriesTitle')}</h1><p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">{lang === 'ar' ? site.industriesIntroAr : site.industriesIntroEn}</p></div></section>
    <section className="page-section"><div className="container-shell"><SectionHeading eyebrow={lang === 'ar' ? 'شركاء التوريد' : 'SUPPLY PARTNERS'} title={lang === 'ar' ? 'احتياجات مختلفة، وتواصل واحد واضح' : 'Different needs, one clear supply process'} description={lang === 'ar' ? 'نتعامل مع الجهات الطبية وفق قائمة المنتجات والمواصفات والكميات المطلوبة، مع إتاحة طلب عرض سعر مخصص لكل مؤسسة.' : 'We work with healthcare organizations based on their product lists, specifications and required quantities, with a tailored quotation request for each organization.'} /><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{sectors.map(({ icon: Icon, title, body }, i) => <div key={title} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900"><span className="absolute -end-3 -top-7 text-7xl font-black text-slate-50 dark:text-slate-800/60">0{i + 1}</span><div className="relative"><div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Icon size={23} /></div><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{body}</p></div></div>)}</div></div></section>
    <section className="container-shell pb-20"><div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-sky-900 p-8 text-white sm:flex-row sm:items-center sm:p-10"><div><h2 className="text-2xl font-black">{lang === 'ar' ? 'لديك قائمة توريد لمؤسستك؟' : 'Have a supply list for your organization?'}</h2><p className="mt-3 text-sm leading-7 text-sky-100">{lang === 'ar' ? 'أرسل المنتجات والكميات المطلوبة وسنراجعها معك.' : 'Send us your required products and quantities and we will review them with you.'}</p></div><Button asChild variant="white" size="lg"><Link to="/quote">{t('requestQuote')} <ClipboardList size={17} /></Link></Button></div></section>
  </>
}
