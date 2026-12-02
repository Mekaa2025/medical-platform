import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { ProductCard } from '@/components/ProductCard'
import { Input, Select } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/PageMeta'

export default function Products() {
  const { lang, t, categories } = useApp()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') || '')
  const [category, setCategory] = useState(params.get('category') || '')
  const [page, setPage] = useState(Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1))
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true)
      const query = new URLSearchParams()
      if (search.trim()) query.set('q', search.trim())
      if (category) query.set('category', category)
      query.set('page', String(page))
      query.set('limit', '12')
      setParams(Object.fromEntries(query.entries()), { replace: true })
      api.get(`/products?${query.toString()}`)
        .then((data) => {
          setProducts(data.items || [])
          setPagination(data.pagination || { page: 1, pages: 1, total: (data.items || []).length })
        })
        .catch(() => { setProducts([]); setPagination({ page: 1, pages: 1, total: 0 }) })
        .finally(() => setLoading(false))
    }, 250)
    return () => clearTimeout(timer)
  }, [search, category, page, setParams])

  const updateSearch = (value) => { setSearch(value); setPage(1) }
  const updateCategory = (value) => { setCategory(value); setPage(1) }

  return <>
    <PageMeta title={t('products')} description={lang === 'ar' ? 'كتالوج المستلزمات والأدوات الطبية بالجملة في مصر.' : 'Browse our wholesale medical supplies and equipment catalogue in Egypt.'} />
    <section className="bg-slate-50 py-14 dark:bg-slate-900/50">
      <div className="container-shell"><div className="mb-3 text-xs font-bold tracking-widest text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'كتالوج المنتجات' : 'PRODUCT CATALOGUE'}</div><h1 className="text-4xl font-black text-slate-950 dark:text-white">{t('products')}</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">{lang === 'ar' ? 'ابحث في تصنيفات المنتجات الطبية واستعرض التفاصيل والمواصفات، ثم أرسل طلب عرض سعر بالكميات التي تحتاج إليها.' : 'Search medical product categories, review details and specifications, then request a quotation for the quantities you need.'}</p></div>
    </section>
    <section className="container-shell page-section">
      <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_280px_auto] dark:border-slate-800 dark:bg-slate-900">
        <div className="relative"><Search className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><Input value={search} onChange={(e) => updateSearch(e.target.value)} placeholder={t('search')} className="ps-10" /></div>
        <Select value={category} onChange={(e) => updateCategory(e.target.value)}><option value="">{t('allCategories')}</option>{categories.map((c) => <option key={c.id} value={c.slug}>{lang === 'ar' ? c.name_ar : c.name_en}</option>)}</Select>
        <button onClick={() => { updateSearch(''); updateCategory('') }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"><X size={16} />{lang === 'ar' ? 'مسح الفلاتر' : 'Clear filters'}</button>
      </div>
      <div className="mb-5 flex items-center justify-between"><p className="text-sm font-bold text-slate-700 dark:text-slate-200">{t('results')} <span className="ms-1 text-slate-400">({pagination.total})</span></p><span className="inline-flex items-center gap-2 text-xs text-slate-400"><SlidersHorizontal size={14} />{lang === 'ar' ? 'فلترة حسب الاسم والتصنيف' : 'Filter by name and category'}</span></div>
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[340px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />)}</div> : products.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700"><div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800"><Search size={24} /></div><h3 className="font-extrabold text-slate-800 dark:text-white">{t('noProducts')}</h3><p className="mt-2 text-sm text-slate-500">{t('noProductsHint')}</p></div>}
      {!loading && pagination.pages > 1 && <div className="mt-10 flex items-center justify-center gap-4"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))}><ChevronLeft size={15} />{lang === 'ar' ? 'السابق' : 'Previous'}</Button><span className="text-xs font-semibold text-slate-500">{lang === 'ar' ? `صفحة ${page} من ${pagination.pages}` : `Page ${page} of ${pagination.pages}`}</span><Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage((v) => Math.min(pagination.pages, v + 1))}>{lang === 'ar' ? 'التالي' : 'Next'}<ChevronRight size={15} /></Button></div>}
    </section>
  </>
}
