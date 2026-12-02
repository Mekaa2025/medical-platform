import { useState } from 'react'
import { Clock3, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { whatsappLink } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input, Textarea } from '@/components/ui/input'
import { PageMeta } from '@/components/PageMeta'

const initial = { name: '', phone: '', email: '', subject: '', message: '', website: '' }

export default function Contact() {
  const { lang, t, site } = useApp()
  const [form, setForm] = useState(initial)
  const [sending, setSending] = useState(false)
  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault(); setSending(true)
    try { await api.post('/contact', form); toast.success(t('successContact')); setForm(initial) }
    catch (error) { toast.error(error.message) }
    finally { setSending(false) }
  }
  const address = lang === 'ar' ? site.addressAr : site.addressEn
  const hours = lang === 'ar' ? site.workingHoursAr : site.workingHoursEn
  const whatsapp = whatsappLink(site.whatsapp, lang === 'ar' ? 'مرحباً، أود الاستفسار عن التوريدات الطبية.' : 'Hello, I have an inquiry about medical supplies.')

  return <>
    <PageMeta title={t('contact')} description={t('contactIntro')} />
    <section className="bg-slate-50 py-14 dark:bg-slate-900/50"><div className="container-shell"><div className="mb-3 text-xs font-bold tracking-widest text-sky-800 dark:text-sky-300">{lang === 'ar' ? 'نحن هنا لمساعدتك' : 'WE ARE HERE TO HELP'}</div><h1 className="text-4xl font-black text-slate-950 dark:text-white">{t('contact')}</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">{t('contactIntro')}</p></div></section>
    <section className="container-shell page-section">
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="space-y-4">
          <Card className="p-6"><h2 className="mb-6 text-lg font-extrabold">{t('contactDetails')}</h2><div className="space-y-5">
            {site.phone && <div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Phone size={18} /></span><div><p className="text-xs text-slate-400">{t('phoneLabel')}</p><a className="mt-1 block text-sm font-bold text-slate-800 hover:text-sky-700 dark:text-slate-200" href={`tel:${site.phone}`}>{site.phone}</a></div></div>}
            {site.email && <div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Mail size={18} /></span><div><p className="text-xs text-slate-400">{t('emailLabel')}</p><a className="mt-1 block break-all text-sm font-bold text-slate-800 hover:text-sky-700 dark:text-slate-200" href={`mailto:${site.email}`}>{site.email}</a></div></div>}
            {address && <div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><MapPin size={18} /></span><div><p className="text-xs text-slate-400">{t('address')}</p><p className="mt-1 text-sm font-bold leading-6 text-slate-800 dark:text-slate-200">{address}</p></div></div>}
            {hours && <div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Clock3 size={18} /></span><div><p className="text-xs text-slate-400">{t('workingHours')}</p><p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">{hours}</p></div></div>}
            {!site.phone && !site.email && !address && !hours && <p className="text-sm leading-7 text-slate-500">{lang === 'ar' ? 'يمكن إضافة بيانات التواصل والعنوان ومواعيد العمل من لوحة التحكم.' : 'Phone, email, address and working hours can be added from the admin dashboard.'}</p>}
          </div>
          {site.whatsapp && <Button asChild className="mt-7 w-full bg-emerald-600 hover:bg-emerald-700"><a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} />{t('whatsapp')}</a></Button>}
          </Card>
          {site.mapUrl && <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"><iframe title="Company location" src={site.mapUrl} className="h-64 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>}
        </div>
        <Card className="p-6 sm:p-8"><div className="mb-7"><h2 className="text-xl font-extrabold">{lang === 'ar' ? 'أرسل لنا رسالة' : 'Send Us a Message'}</h2><p className="mt-2 text-sm text-slate-500">{lang === 'ar' ? 'املأ النموذج وسنراجع رسالتك.' : 'Fill in the form and we will review your message.'}</p></div>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2"><Field label={t('name')} required><Input value={form.name} onChange={update('name')} required maxLength={120} /></Field><Field label={t('phone')}><Input type="tel" value={form.phone} onChange={update('phone')} maxLength={30} /></Field><Field label={t('email')} required><Input type="email" value={form.email} onChange={update('email')} required maxLength={180} /></Field><Field label={t('subject')}><Input value={form.subject} onChange={update('subject')} maxLength={180} /></Field></div>
            <Field label={t('message')} required><Textarea value={form.message} onChange={update('message')} required minLength={5} maxLength={5000} className="min-h-40" /></Field>
            <div className="hidden" aria-hidden="true"><label>Leave this field empty<input tabIndex="-1" autoComplete="off" value={form.website} onChange={update('website')} /></label></div>
            <div className="flex justify-end border-t border-slate-100 pt-5 dark:border-slate-800"><Button type="submit" size="lg" disabled={sending}>{sending ? t('loading') : t('sendMessage')} <Send size={16} /></Button></div>
          </form>
        </Card>
      </div>
    </section>
  </>
}
