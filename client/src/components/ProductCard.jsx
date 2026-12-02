import { ArrowUpLeft, ArrowUpRight, FileText, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { localized } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function ProductCard({ product }) {
  const { lang, t, isRTL } = useApp()
  const title = localized(product, 'name', lang)
  return <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-900">
    <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
      {product.image_url ? <img src={product.image_url} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-slate-300"><FileText size={42} /></div>}
      <span className="absolute bottom-3 start-3 rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur">{(lang === 'ar' ? product.category_name_ar : product.category_name_en) || (lang === 'ar' ? 'غير مصنف' : 'Uncategorized')}</span>
    </Link>
    <div className="p-5">
      <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-sky-800 dark:text-white dark:group-hover:text-sky-300">{title}</h3>
      <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500 dark:text-slate-400">{localized(product, 'description', lang)}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <span className="text-[10px] font-medium text-slate-400">{lang === 'ar' ? 'سعر الجملة عند الطلب' : 'Wholesale quote on request'}</span>
        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" size="sm" className="shrink-0 px-2 text-sky-800 dark:text-sky-300">
            <Link to={`/products/${product.slug}`}>{t('viewDetails')} {isRTL ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="shrink-0 px-2">
            <Link to={`/quote?product=${encodeURIComponent(product.slug)}`}><MessageCircle size={14} />{lang === 'ar' ? 'اطلب سعر' : 'Get quote'}</Link>
          </Button>
        </div>
      </div>
    </div>
  </article>
}
