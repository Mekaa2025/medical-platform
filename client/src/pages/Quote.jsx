import { useEffect, useState } from 'react'
import { ClipboardCheck, ShieldCheck } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input, Select, Textarea } from '@/components/ui/input'
import { PageMeta } from '@/components/PageMeta'

const initialForm = { companyName: '', contactName: '', organizationType: '', phone: '', email: '', city: '', products: '', quantities: '', notes: '', website: '' }

export default function Quote() {
  const { lang, t } = useApp()
  const [params] = useSearchParams()
  const productSlug = params.get('product')
  const [form, setForm] = useState(initialForm)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (productSlug) api.get(`/products/${encodeURIComponent(productSlug)}`).then((product) => setForm((prev) => ({ ...prev, products: lang === 'ar' ? product.name_ar : product.name_en }))).catch(() => {})
  }, [productSlug, lang])

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await api.post('/quotes', form)
      toast.success(t('successQuote'))
      setForm(initialForm)
    } catch (error) {
      toast.error(error.message)
    } finally { setSending(false) }
  }

  return <>
    <PageMeta title={t('quote')} description={lang === 'ar' ? 'أرسل طلب عرض سعر لتوريد المستلزمات الطبية والكميات المطلوبة.' : 'Submit a quote request for medical supplies and required quantities.'} />
    <section className="bg-slate-50 py-14 dark:bg-slate-900/50"><div className="container-shell"><div className="mb-3 text-xs font-bold tracking-widest text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'ابدأ طلب التوريد' : 'START A SUPPLY REQUEST'}</div><h1 className="text-4xl font-black text-slate-950 dark:text-white">{t('quote')}</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">{lang === 'ar' ? 'أدخل بيانات مؤسستك وقائمة المنتجات والكميات المطلوبة. سيحتفظ النظام بطلبك لتتمكن إدارة الشركة من متابعته.' : 'Provide your organization details, required products and quantities. Your request will be stored for the company team to follow up.'}</p></div></section>
    <section className="container-shell page-section">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.72fr_1.28fr]">
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-br from-sky-800 to-blue-900 p-7 text-white"><ClipboardCheck size={28} /><h2 className="mt-8 text-xl font-black">{lang === 'ar' ? 'عرض سعر يناسب احتياجك' : 'A quotation shaped around your needs'}</h2><p className="mt-3 text-sm leading-7 text-sky-100">{lang === 'ar' ? 'كلما كانت تفاصيل المنتجات والكميات أوضح، أصبح من الأسهل مراجعة طلبك والرد عليك.' : 'The clearer your product and quantity details, the easier it is for the team to review and respond.'}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"><div className="mb-3 flex items-center gap-2 font-bold text-slate-900 dark:text-white"><ShieldCheck size={18} className="text-emerald-600" />{lang === 'ar' ? 'بياناتك في أمان' : 'Your information is protected'}</div><p className="text-sm leading-7 text-slate-500 dark:text-slate-400">{lang === 'ar' ? 'يتم حفظ الطلب في قاعدة بيانات الموقع، ولا يتم عرض بيانات التواصل على صفحات الموقع العامة.' : 'Your request is stored in the website database. Contact details are not displayed on public pages.'}</p></div>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('companyName')} required><Input value={form.companyName} onChange={update('companyName')} required maxLength={160} /></Field>
              <Field label={t('contactName')} required><Input value={form.contactName} onChange={update('contactName')} required maxLength={120} /></Field>
              <Field label={t('organizationType')} required><Select value={form.organizationType} onChange={update('organizationType')} required><option value="">{t('selectType')}</option><option value="Hospital">{t('hospital')}</option><option value="Clinic">{t('clinic')}</option><option value="Medical Center">{t('medicalCenter')}</option><option value="Laboratory">{t('laboratory')}</option><option value="Company">{t('company')}</option><option value="Other">{t('other')}</option></Select></Field>
              <Field label={t('phone')} required><Input type="tel" value={form.phone} onChange={update('phone')} required maxLength={30} placeholder="01xxxxxxxxx" /></Field>
              <Field label={t('email')} required><Input type="email" value={form.email} onChange={update('email')} required maxLength={180} /></Field>
              <Field label={t('city')} required><Input value={form.city} onChange={update('city')} required maxLength={100} placeholder={lang === 'ar' ? 'مثال: القاهرة، مصر الجديدة' : 'e.g. Cairo, Heliopolis'} /></Field>
            </div>
            <Field label={t('requestedProducts')} required hint={lang === 'ar' ? 'اكتب أسماء المنتجات أو أرقامها المرجعية إن وجدت.' : 'List product names or reference numbers, if available.'}><Textarea value={form.products} onChange={update('products')} required maxLength={5000} /></Field>
            <Field label={t('quantities')} hint={lang === 'ar' ? 'يمكنك كتابة الكمية بجانب كل منتج.' : 'You can write the quantity next to each product.'}><Textarea value={form.quantities} onChange={update('quantities')} maxLength={3000} className="min-h-20" /></Field>
            <Field label={t('notes')}><Textarea value={form.notes} onChange={update('notes')} maxLength={5000} /></Field>
            <div className="hidden" aria-hidden="true"><label>Leave this field empty<input tabIndex="-1" autoComplete="off" value={form.website} onChange={update('website')} /></label></div>
            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-5 text-slate-400">{lang === 'ar' ? 'سيتم استخدام بياناتك لمتابعة طلب التوريد فقط.' : 'Your information will be used to follow up on this supply request.'}</p><Button type="submit" size="lg" disabled={sending}>{sending ? t('loading') : t('submit')} <ClipboardCheck size={17} /></Button></div>
          </form>
        </Card>
      </div>
    </section>
  </>
}
