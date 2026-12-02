import { useEffect, useState } from 'react'
import { Activity, ArrowUpLeft, ArrowUpRight, BadgeCheck, Bed, Building2, ClipboardCheck, HeartPulse, Hospital, Microscope, Package, ShieldCheck, Stethoscope, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { localized } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '@/components/ui/section-heading'
import { ProductCard } from '@/components/ProductCard'
import { PageMeta } from '@/components/PageMeta'

const iconMap = { Package, Activity, HeartPulse, Hospital, ShieldCheck, Stethoscope, Building2, ClipboardCheck, Microscope, Bed }
const iconFor = (name) => iconMap[name] || Package

export default function Home() {
  const { lang, t, site, categories, isRTL } = useApp()
  const [products, setProducts] = useState([])
  useEffect(() => { api.get('/products?featured=true&limit=4').then((data) => setProducts(data.items || [])).catch(() => {}) }, [])

  const benefits = [
    { icon: Truck, title: t('wholesale'), body: t('wholesaleDesc') },
    { icon: Package, title: t('variety'), body: t('varietyDesc') },
    { icon: BadgeCheck, title: t('pricing'), body: t('pricingDesc') },
    { icon: Activity, title: t('communication'), body: t('communicationDesc') },
    { icon: ShieldCheck, title: t('quality'), body: t('qualityDesc') },
    { icon: ClipboardCheck, title: t('flexibility'), body: t('flexibilityDesc') },
  ]

  const industries = [
    { icon: Hospital, title: lang === 'ar' ? 'المستشفيات' : 'Hospitals', body: t('hospitalsDesc') },
    { icon: Stethoscope, title: lang === 'ar' ? 'العيادات الطبية' : 'Medical Clinics', body: t('clinicsDesc') },
    { icon: Building2, title: lang === 'ar' ? 'المراكز الطبية' : 'Medical Centers', body: t('centersDesc') },
    { icon: Activity, title: lang === 'ar' ? 'معامل التحاليل' : 'Laboratories', body: t('labsDesc') },
  ]

  return <>
    <PageMeta title={lang === 'ar' ? site.heroTitleAr : site.heroTitleEn} description={lang === 'ar' ? site.heroDescriptionAr : site.heroDescriptionEn} />
    <section className="hero-grid relative overflow-hidden">
      <div className="container-shell grid min-h-[620px] items-center gap-10 py-16 lg:grid-cols-[1fr_0.92fr] lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/80 px-4 py-2 text-xs font-bold text-sky-800 shadow-sm dark:border-sky-900 dark:bg-slate-900/80 dark:text-sky-300">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-200"><Activity size={14} /></span>
            {lang === 'ar' ? 'توريد طبي للأعمال والمؤسسات' : 'B2B Medical Supply Partner'}
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.35] tracking-tight text-slate-950 sm:text-5xl lg:text-[54px] lg:leading-[1.22] dark:text-white">{lang === 'ar' ? site.heroTitleAr : site.heroTitleEn}</h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">{lang === 'ar' ? site.heroDescriptionAr : site.heroDescriptionEn}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/products">{t('explore')} {isRTL ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/quote">{t('requestQuote')}</Link></Button>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600" />{lang === 'ar' ? 'حلول توريد للمؤسسات' : 'Organizational supply solutions'}</span>
            <span className="inline-flex items-center gap-2"><Package size={16} className="text-sky-700" />{lang === 'ar' ? 'كتالوج منتجات متنوع' : 'A broad product catalogue'}</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[590px]">
          <div className="absolute -inset-5 rounded-[45px] bg-gradient-to-br from-sky-100 to-blue-100 blur-2xl dark:from-sky-950/50 dark:to-blue-950/30" />
          <div className="hero-image-mask relative aspect-[1.08/1] border-[7px] border-white shadow-2xl shadow-sky-950/10 dark:border-slate-800">
            <img src={site.heroImage || 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1500&q=85'} alt={lang === 'ar' ? 'مستلزمات وتجهيزات طبية' : 'Medical supplies and healthcare equipment'} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-5 start-0 flex max-w-[255px] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><ShieldCheck size={22} /></div>
            <div><p className="text-sm font-extrabold text-slate-900 dark:text-white">{lang === 'ar' ? 'شريك لتلبية احتياجاتك' : 'Your supply partner'}</p><p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">{lang === 'ar' ? 'تواصل مباشر وعروض أسعار واضحة' : 'Direct contact and clear quotations'}</p></div>
          </div>
          <div className="absolute -top-5 end-5 hidden rounded-2xl border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur md:block dark:border-slate-700 dark:bg-slate-900/90">
            <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300"><HeartPulse size={19} /></span><span className="text-xs font-extrabold text-slate-800 dark:text-white">{lang === 'ar' ? 'قطاع الرعاية الصحية' : 'Healthcare sector'}</span></div>
          </div>
        </div>
      </div>
    </section>

    <section className="page-section">
      <div className="container-shell">
        <SectionHeading eyebrow={lang === 'ar' ? 'كتالوج التوريدات' : 'SUPPLY CATALOGUE'} title={t('featuredCategories')} description={t('categoriesSubtitle')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = iconFor(category.icon)
            return <Link to={`/products?category=${category.slug}`} key={category.id} className="group relative min-h-[220px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-5 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              {category.image_url && <img src={category.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-105 group-hover:opacity-35 dark:opacity-20" />}
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/85 to-white/20 dark:from-slate-950 dark:via-slate-950/85 dark:to-slate-950/15" />
              <div className="relative flex h-full min-h-[180px] flex-col justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-sky-800 shadow-sm dark:bg-slate-800 dark:text-sky-300"><Icon size={23} /></span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{localized(category, 'name', lang)}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-400">{localized(category, 'description', lang)}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-800 dark:text-sky-300">{t('explore')} {isRTL ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}</span>
                </div>
              </div>
            </Link>
          })}
        </div>
      </div>
    </section>

    <section className="page-section bg-slate-50/80 dark:bg-slate-900/40">
      <div className="container-shell">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl"><SectionHeading align="start" eyebrow={lang === 'ar' ? 'اختيارات من الكتالوج' : 'FROM OUR CATALOGUE'} title={t('featuredProducts')} description={t('featuredProductsSubtitle')} /></div>
          <Button asChild variant="outline" className="mb-10 shrink-0"><Link to="/products">{t('allProducts')} {isRTL ? <ArrowUpLeft size={16} /> : <ArrowUpRight size={16} />}</Link></Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {!products.length && <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">{lang === 'ar' ? 'سيتم عرض المنتجات المميزة هنا بعد إضافتها من لوحة التحكم.' : 'Featured products will appear here once added from the admin dashboard.'}</div>}
      </div>
    </section>

    <section className="page-section">
      <div className="container-shell">
        <SectionHeading eyebrow={lang === 'ar' ? 'قيمة مضافة' : 'OUR APPROACH'} title={t('whyUs')} description={lang === 'ar' ? site.whyUsSubtitleAr : site.whyUsSubtitleEn} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ icon: Icon, title, body }, index) => <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 transition hover:border-sky-100 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-900">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Icon size={23} /></div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">{body}</p>
          </div>)}
        </div>
      </div>
    </section>

    <section className="page-section bg-slate-50 dark:bg-slate-900/40">
      <div className="container-shell">
        <SectionHeading eyebrow={lang === 'ar' ? 'القطاعات المستهدفة' : 'WHO WE SERVE'} title={t('industriesTitle')} description={t('industriesSubtitle')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map(({ icon: Icon, title, body }) => <div key={title} className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-900">
            <Icon className="mb-5 text-sky-700 dark:text-sky-300" size={28} />
            <h3 className="font-extrabold text-slate-900 dark:text-white">{title}</h3><p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">{body}</p>
          </div>)}
        </div>
      </div>
    </section>

    <section className="container-shell pb-20 pt-8">
      <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-sky-800 via-blue-800 to-indigo-900 px-7 py-12 sm:px-12 sm:py-14">
        <div className="soft-grid absolute inset-0 opacity-30" />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl"><div className="mb-3 text-xs font-bold tracking-widest text-sky-200">{lang === 'ar' ? 'ابدأ طلب التوريد' : 'START A SUPPLY REQUEST'}</div><h2 className="text-3xl font-black leading-tight text-white sm:text-4xl">{lang === 'ar' ? site.ctaTitleAr : site.ctaTitleEn}</h2><p className="mt-4 max-w-xl text-sm leading-7 text-sky-100/85">{lang === 'ar' ? site.ctaSubtitleAr : site.ctaSubtitleEn}</p></div>
          <Button asChild variant="white" size="lg" className="shrink-0"><Link to="/quote">{t('requestQuote')} {isRTL ? <ArrowUpLeft size={17} /> : <ArrowUpRight size={17} />}</Link></Button>
        </div>
      </div>
    </section>
  </>
}
