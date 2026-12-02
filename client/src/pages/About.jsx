import { ArrowUpRight, BadgeCheck, Building2, ClipboardList, Eye, HeartHandshake, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '@/components/ui/section-heading'
import { PageMeta } from '@/components/PageMeta'

export default function About() {
  const { lang, t, site } = useApp()
  const cards = [
    { icon: Eye, title: t('aboutVision'), body: lang === 'ar' ? site.aboutVisionAr : site.aboutVisionEn },
    { icon: HeartHandshake, title: t('aboutMission'), body: lang === 'ar' ? site.aboutMissionAr : site.aboutMissionEn },
    { icon: Target, title: t('aboutGoals'), body: lang === 'ar' ? site.aboutGoalsAr : site.aboutGoalsEn },
  ]
  return <>
    <PageMeta title={t('about')} description={lang === 'ar' ? site.descriptionAr : site.descriptionEn} />
    <section className="hero-grid border-b border-slate-100 py-16 dark:border-slate-900 sm:py-20">
      <div className="container-shell grid items-center gap-10 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <div className="mb-4 text-xs font-bold tracking-[.16em] text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'نبذة عن الشركة' : 'ABOUT THE COMPANY'}</div>
          <h1 className="text-4xl font-black leading-tight text-slate-950 sm:text-5xl dark:text-white">{lang === 'ar' ? site.aboutPageTitleAr : site.aboutPageTitleEn}</h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300">{lang === 'ar' ? site.aboutPageSubtitleAr : site.aboutPageSubtitleEn}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link to="/products">{t('explore')} <ArrowUpRight size={16} /></Link></Button><Button asChild variant="outline"><Link to="/quote">{t('requestQuote')}</Link></Button></div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 rounded-[34px] bg-sky-100 blur-2xl dark:bg-sky-950/50" />
          <img src={site.aboutImage || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85'} alt={lang === 'ar' ? 'بيئة عمل طبية' : 'Healthcare work environment'} className="relative aspect-[5/4] w-full rounded-[28px] object-cover shadow-2xl" />
        </div>
      </div>
    </section>

    <section className="page-section">
      <div className="container-shell">
        <SectionHeading eyebrow={lang === 'ar' ? 'منهج عملنا' : 'HOW WE WORK'} title={lang === 'ar' ? 'توريد مبني على فهم احتياجات القطاع الطبي' : 'Supply built around healthcare needs'} description={lang === 'ar' ? 'نركز على تقديم تجربة واضحة تبدأ بفهم قائمة الاحتياجات، ثم مناقشة المنتجات والمواصفات والكميات، وصولاً إلى عرض التوريد المناسب.' : 'We focus on a clear process: understanding the requirement list, discussing products, specifications and quantities, then preparing a suitable supply quotation.'} />
        <div className="grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: Icon, title, body }) => <div key={title} className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900"><div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Icon size={23} /></div><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{body}</p></div>)}
        </div>
      </div>
    </section>

    <section className="page-section bg-slate-50 dark:bg-slate-900/40">
      <div className="container-shell grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-sky-800 p-7 text-white"><Building2 size={28} /><p className="mt-8 text-2xl font-black">B2B</p><p className="mt-2 text-xs leading-6 text-sky-100">{lang === 'ar' ? 'توريد للمستشفيات والمؤسسات' : 'Supply for healthcare organizations'}</p></div>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-950"><ClipboardList size={28} className="text-sky-700 dark:text-sky-300" /><p className="mt-8 text-lg font-extrabold text-slate-900 dark:text-white">{lang === 'ar' ? 'طلبات مخصصة' : 'Tailored Requests'}</p><p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">{lang === 'ar' ? 'حسب المنتج والكمية والمواصفات' : 'Based on product, quantity and specifications'}</p></div>
        </div>
        <div><div className="mb-3 text-xs font-bold tracking-widest text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'مجالات التوريد' : 'SUPPLY SCOPE'}</div><h2 className="text-3xl font-black leading-tight text-slate-950 dark:text-white">{lang === 'ar' ? 'كتالوج مرن قابل للتوسع مع احتياجاتك' : 'A flexible catalogue that grows with your needs'}</h2><p className="mt-5 text-sm leading-8 text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'يعرض الموقع الفئات والمنتجات بصورة منظمة، ويمكن لفريق الإدارة تحديث الصور والأوصاف والمواصفات وإضافة منتجات جديدة من لوحة التحكم دون الحاجة إلى تعديل الكود.' : 'The website presents products and categories in an organized catalogue. The administration team can update images, descriptions and specifications, and add new products from the dashboard without changing the code.'}</p><div className="mt-7 flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200"><BadgeCheck className="text-emerald-600" size={19} />{lang === 'ar' ? 'لا نعرض أسعارًا ثابتة؛ يتم إعداد عروض الأسعار حسب الطلب.' : 'No fixed prices: quotations are prepared according to each request.'}</div></div>
      </div>
    </section>
  </>
}
