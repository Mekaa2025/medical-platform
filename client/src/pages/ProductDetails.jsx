import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, MessageCircle, Package, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { localized, whatsappLink } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ProductCard } from '@/components/ProductCard'
import { PageMeta } from '@/components/PageMeta'

export default function ProductDetails() {
  const { slug } = useParams()
  const { lang, t, site, isRTL } = useApp()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    api.get(`/products/${slug}`).then((data) => {
      setProduct(data)
      api.get(`/products?category=${encodeURIComponent(data.category_slug || '')}&limit=4`)
        .then((result) => setRelated((result.items || []).filter((p) => p.id !== data.id).slice(0, 3)))
        .catch(() => setRelated([]))
    }).catch(() => setProduct(null)).finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="container-shell py-24 text-center text-sm text-slate-500">{t('loading')}</div>
  if (!product) return <div className="container-shell py-24 text-center"><h1 className="text-2xl font-black">{t('productNotFound')}</h1><Button asChild className="mt-6"><Link to="/products">{t('backToProducts')}</Link></Button></div>

  const name = localized(product, 'name', lang)
  const whatsapp = whatsappLink(site.whatsapp, lang === 'ar' ? `مرحباً، أود الاستفسار عن المنتج: ${name}` : `Hello, I would like to ask about: ${name}`)
  const productSchema = { '@context': 'https://schema.org', '@type': 'Product', name, description: localized(product, 'description', lang), image: product.image_url || undefined, category: lang === 'ar' ? product.category_name_ar : product.category_name_en }
  return <>
    <PageMeta title={name} description={localized(product, 'description', lang)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, '\\u003c') }} />
    <section className="bg-slate-50 py-5 dark:bg-slate-900/50"><div className="container-shell"><Link to="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-sky-800 dark:hover:text-sky-300">{isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}{t('backToProducts')}</Link></div></section>
    <section className="container-shell py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr]">
        <div className="overflow-hidden rounded-[28px] bg-slate-100 dark:bg-slate-900"><img src={product.image_url || 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1200&q=85'} alt={name} className="aspect-[4/3] w-full object-cover" /></div>
        <div className="flex flex-col justify-center">
          {product.category_name_en && <Badge className="mb-4 w-fit">{lang === 'ar' ? product.category_name_ar : product.category_name_en}</Badge>}
          <h1 className="text-3xl font-black leading-tight text-slate-950 sm:text-4xl dark:text-white">{name}</h1>
          <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">{localized(product, 'description', lang)}</p>
          <div className="mt-7 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-sm leading-7 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-100"><div className="mb-1 flex items-center gap-2 font-bold"><ShieldCheck size={17} />{t('noPrices')}</div>{lang === 'ar' ? 'يرجى إرسال الكمية والمواصفات المطلوبة للحصول على عرض مناسب.' : 'Share your required quantity and specifications to receive a tailored quotation.'}</div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to={`/quote?product=${encodeURIComponent(product.slug)}`}>{t('requestInfo')} <ClipboardList size={17} /></Link></Button>
            {site.whatsapp && <Button asChild size="lg" variant="outline"><a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} />{t('whatsapp')}</a></Button>}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        <Card className="p-6"><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Package size={20} /></span><h2 className="text-lg font-extrabold">{t('productSpecifications')}</h2></div>
          {product.specifications?.length ? <div className="divide-y divide-slate-100 dark:divide-slate-800">{product.specifications.map((spec, i) => <div key={i} className="flex justify-between gap-5 py-3 text-sm"><span className="font-semibold text-slate-500">{spec.label}</span><span className="text-end font-medium text-slate-800 dark:text-slate-200">{spec.value}</span></div>)}</div> : <p className="text-sm leading-7 text-slate-500">{lang === 'ar' ? 'يمكن تحديد المواصفات الفنية المطلوبة عند طلب عرض السعر.' : 'Required technical specifications can be discussed as part of your quotation request.'}</p>}
        </Card>
        <Card className="p-6"><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><CheckCircle2 size={20} /></span><h2 className="text-lg font-extrabold">{t('productUses')}</h2></div><p className="whitespace-pre-line text-sm leading-8 text-slate-600 dark:text-slate-300">{localized(product, 'uses', lang) || (lang === 'ar' ? 'تختلف الاستخدامات بحسب موديل المنتج ومواصفاته، ويمكن توضيح الاحتياج عند طلب عرض السعر.' : 'Typical uses depend on the selected model and specifications. Please include your intended use in the quotation request.')}</p></Card>
      </div>
    </section>
    {related.length > 0 && <section className="bg-slate-50 py-14 dark:bg-slate-900/50"><div className="container-shell"><h2 className="mb-7 text-2xl font-black">{t('relatedProducts')}</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div></div></section>}
  </>
}
