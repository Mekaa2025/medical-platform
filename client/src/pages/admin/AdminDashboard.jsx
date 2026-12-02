import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Activity, ArrowUpRight, Building2, ClipboardList, ImagePlus, LayoutDashboard, LogOut, Mail,
  Moon, Package, Pencil, Plus, RefreshCw, Save, Search, Settings, Shield, ShieldCheck, Sun, Trash2, Upload, X,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Field } from '@/components/ui/field'
import { Input, Select, Textarea } from '@/components/ui/input'

const emptyProduct = {
  category_id: '', slug: '', name_ar: '', name_en: '', description_ar: '', description_en: '',
  uses_ar: '', uses_en: '', specifications: [], image_url: '', image_key: '', featured: false, active: true,
}
const emptyCategory = {
  slug: '', name_ar: '', name_en: '', description_ar: '', description_en: '', image_url: '', image_key: '', icon: 'Package', sort_order: 0, active: true,
}
const statusOptions = ['new', 'contacted', 'in_progress', 'completed', 'rejected']
const statusLabels = { new: 'New', contacted: 'Contacted', in_progress: 'In progress', completed: 'Completed', rejected: 'Rejected', read: 'Read', replied: 'Replied', archived: 'Archived' }

function StatusBadge({ status }) {
  const variant = status === 'completed' || status === 'replied' ? 'success' : status === 'in_progress' || status === 'contacted' ? 'warning' : status === 'rejected' || status === 'archived' ? 'danger' : 'default'
  return <Badge variant={variant}>{statusLabels[status] || status}</Badge>
}

function Modal({ title, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <div className={`my-auto max-h-[92vh] w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95"><h2 className="font-extrabold text-slate-900 dark:text-white">{title}</h2><Button variant="ghost" size="icon" onClick={onClose}><X size={18} /></Button></div>
      <div className="p-6">{children}</div>
    </div>
  </div>
}

function ImageUploader({ label, value, onUploaded, hint }) {
  const [busy, setBusy] = useState(false)
  const uploadImage = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Please select an image file.')
    const data = new FormData(); data.append('file', file)
    setBusy(true)
    try {
      const result = await api.post('/admin/uploads', data)
      onUploaded(result)
      toast.success('Image uploaded successfully.')
    } catch (error) { toast.error(error.message) }
    finally { setBusy(false) }
  }
  return <div className="space-y-2">
    <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>
    <div className="flex flex-wrap items-center gap-4">
      <div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
        {value ? <img src={value} alt="Preview" className="h-full w-full object-cover" /> : <ImagePlus className="text-slate-400" size={26} />}
      </div>
      <div className="flex flex-col items-start gap-2">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
          <Upload size={15} /> {busy ? 'Uploading...' : 'Upload image'}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" className="hidden" disabled={busy} onChange={(e) => uploadImage(e.target.files?.[0])} />
        </label>
        <span className="max-w-sm text-[11px] leading-5 text-slate-400">{hint || 'JPG, PNG, WEBP, AVIF or GIF. Maximum 5 MB.'}</span>
      </div>
    </div>
  </div>
}

function StatCard({ icon: Icon, label, value, tone = 'sky', note }) {
  const tones = { sky: 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300', emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300', violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300' }
  return <Card className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p><p className="mt-3 text-3xl font-black text-slate-950 dark:text-white">{value ?? 0}</p></div><span className={`grid h-11 w-11 place-items-center rounded-xl ${tones[tone]}`}><Icon size={21} /></span></div>{note && <p className="mt-4 text-[11px] text-slate-400">{note}</p>}</Card>
}

function ProductEditor({ initial, categories, onClose, onSaved }) {
  const [form, setForm] = useState({ ...emptyProduct, ...initial, specifications: initial?.specifications || [] })
  const [specText, setSpecText] = useState((initial?.specifications || []).map((s) => `${s.label}: ${s.value}`).join('\n'))
  const [saving, setSaving] = useState(false)
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    const specifications = specText.split('\n').map((line) => {
      const splitAt = line.indexOf(':')
      return splitAt > -1 ? { label: line.slice(0, splitAt).trim(), value: line.slice(splitAt + 1).trim() } : { label: line.trim(), value: '' }
    }).filter((s) => s.label)
    const payload = { ...form, category_id: form.category_id ? Number(form.category_id) : null, specifications }
    try {
      if (initial?.id) await api.put(`/admin/products/${initial.id}`, payload)
      else await api.post('/admin/products', payload)
      toast.success(initial?.id ? 'Product updated.' : 'Product created.')
      onSaved()
    } catch (error) { toast.error(error.message) }
    finally { setSaving(false) }
  }
  return <Modal title={initial?.id ? 'Edit product' : 'Add product'} onClose={onClose} wide>
    <form onSubmit={save} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name (Arabic)" required><Input required value={form.name_ar} onChange={(e) => set('name_ar', e.target.value)} /></Field>
        <Field label="Product name (English)" required><Input required value={form.name_en} onChange={(e) => set('name_en', e.target.value)} /></Field>
        <Field label="URL slug"><Input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated-from-English-name" /></Field>
        <Field label="Category"><Select value={form.category_id ?? ''} onChange={(e) => set('category_id', e.target.value)}><option value="">Uncategorized</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</Select></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Short description (Arabic)"><Textarea value={form.description_ar} onChange={(e) => set('description_ar', e.target.value)} /></Field><Field label="Short description (English)"><Textarea value={form.description_en} onChange={(e) => set('description_en', e.target.value)} /></Field></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Uses / notes (Arabic)"><Textarea value={form.uses_ar} onChange={(e) => set('uses_ar', e.target.value)} /></Field><Field label="Uses / notes (English)"><Textarea value={form.uses_en} onChange={(e) => set('uses_en', e.target.value)} /></Field></div>
      <Field label="Specifications (one per line: Label: Value)" hint="Example: Material: Stainless steel"><Textarea value={specText} onChange={(e) => setSpecText(e.target.value)} className="min-h-24 font-mono text-xs" /></Field>
      <ImageUploader label="Product image" value={form.image_url} onUploaded={(result) => { set('image_url', result.url); set('image_key', result.key) }} />
      <div className="flex flex-wrap gap-6"><label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-sky-700" /> Featured product</label><label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><input type="checkbox" checked={Boolean(form.active)} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-sky-700" /> Published</label></div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-5 dark:border-slate-800"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save product'} <Save size={15} /></Button></div>
    </form>
  </Modal>
}

function CategoryEditor({ initial, onClose, onSaved }) {
  const [form, setForm] = useState({ ...emptyCategory, ...initial })
  const [saving, setSaving] = useState(false)
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      if (initial?.id) await api.put(`/admin/categories/${initial.id}`, form)
      else await api.post('/admin/categories', form)
      toast.success(initial?.id ? 'Category updated.' : 'Category created.')
      onSaved()
    } catch (error) { toast.error(error.message) }
    finally { setSaving(false) }
  }
  return <Modal title={initial?.id ? 'Edit category' : 'Add category'} onClose={onClose}>
    <form onSubmit={save} className="space-y-4">
      <Field label="Category name (Arabic)" required><Input required value={form.name_ar} onChange={(e) => set('name_ar', e.target.value)} /></Field>
      <Field label="Category name (English)" required><Input required value={form.name_en} onChange={(e) => set('name_en', e.target.value)} /></Field>
      <Field label="URL slug"><Input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated-from-English-name" /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Description (Arabic)"><Textarea value={form.description_ar} onChange={(e) => set('description_ar', e.target.value)} /></Field><Field label="Description (English)"><Textarea value={form.description_en} onChange={(e) => set('description_en', e.target.value)} /></Field></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Lucide icon name"><Input value={form.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Package" /></Field><Field label="Sort order"><Input type="number" min="0" value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} /></Field></div>
      <ImageUploader label="Category image" value={form.image_url} onUploaded={(result) => { set('image_url', result.url); set('image_key', result.key) }} />
      <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><input type="checkbox" checked={Boolean(form.active)} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-sky-700" /> Published</label>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-5 dark:border-slate-800"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save category'} <Save size={15} /></Button></div>
    </form>
  </Modal>
}

function SettingsPage({ settings, onSaved }) {
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)
  useEffect(() => setForm(settings), [settings])
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const inputFields = [
    ['companyNameAr', 'Company name (Arabic)'], ['companyNameEn', 'Company name (English)'], ['taglineAr', 'Tagline (Arabic)'], ['taglineEn', 'Tagline (English)'],
    ['aboutPageTitleAr', 'About page title (Arabic)'], ['aboutPageTitleEn', 'About page title (English)'],
    ['aboutVisionAr', 'Vision (Arabic)'], ['aboutVisionEn', 'Vision (English)'], ['aboutMissionAr', 'Mission (Arabic)'], ['aboutMissionEn', 'Mission (English)'], ['aboutGoalsAr', 'Goals (Arabic)'], ['aboutGoalsEn', 'Goals (English)'],
    ['industriesIntroAr', 'Industries introduction (Arabic)'], ['industriesIntroEn', 'Industries introduction (English)'],
    ['whyUsSubtitleAr', 'Why choose us subtitle (Arabic)'], ['whyUsSubtitleEn', 'Why choose us subtitle (English)'],
    ['ctaTitleAr', 'Call to action title (Arabic)'], ['ctaTitleEn', 'Call to action title (English)'], ['ctaSubtitleAr', 'Call to action subtitle (Arabic)'], ['ctaSubtitleEn', 'Call to action subtitle (English)'],
    ['heroTitleAr', 'Hero title (Arabic)'], ['heroTitleEn', 'Hero title (English)'], ['phone', 'Phone number'], ['whatsapp', 'WhatsApp number (international format)'], ['email', 'Contact email'], ['city', 'City / Country'],
    ['addressAr', 'Address (Arabic)'], ['addressEn', 'Address (English)'], ['workingHoursAr', 'Working hours (Arabic)'], ['workingHoursEn', 'Working hours (English)'],
    ['facebook', 'Facebook URL'], ['instagram', 'Instagram URL'], ['linkedin', 'LinkedIn URL'], ['mapUrl', 'Google Maps embed URL'],
    ['footerNoteAr', 'Footer note (Arabic)'], ['footerNoteEn', 'Footer note (English)'],
  ]
  const textAreas = [['descriptionAr', 'About / company description (Arabic)'], ['descriptionEn', 'About / company description (English)'], ['aboutPageSubtitleAr', 'About page subtitle (Arabic)'], ['aboutPageSubtitleEn', 'About page subtitle (English)'], ['heroDescriptionAr', 'Hero description (Arabic)'], ['heroDescriptionEn', 'Hero description (English)']]
  const save = async (e) => { e.preventDefault(); setSaving(true); try { const result = await api.put('/admin/site', form); toast.success('Website settings saved.'); onSaved(result.settings) } catch (error) { toast.error(error.message) } finally { setSaving(false) } }
  return <form onSubmit={save} className="space-y-6">
    <Card className="p-6"><div className="mb-6"><h2 className="font-extrabold text-slate-900 dark:text-white">Brand and company information</h2><p className="mt-1 text-xs text-slate-400">Replace the starter placeholders with your verified company details.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">{inputFields.map(([key, label]) => <Field key={key} label={label}><Input value={form[key] || ''} onChange={(e) => set(key, e.target.value)} /></Field>)}</div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{textAreas.map(([key, label]) => <Field key={key} label={label}><Textarea value={form[key] || ''} onChange={(e) => set(key, e.target.value)} /></Field>)}</div>
    </Card>
    <Card className="p-6"><h2 className="mb-5 font-extrabold text-slate-900 dark:text-white">Website images</h2><div className="grid gap-7 md:grid-cols-3">
      <ImageUploader label="Hero image" value={form.heroImage} onUploaded={(r) => set('heroImage', r.url)} />
      <ImageUploader label="About page image" value={form.aboutImage} onUploaded={(r) => set('aboutImage', r.url)} />
      <ImageUploader label="Company logo" value={form.logoImage} onUploaded={(r) => set('logoImage', r.url)} />
    </div></Card>
    <div className="flex justify-end"><Button type="submit" size="lg" disabled={saving}>{saving ? 'Saving...' : 'Save website settings'} <Save size={16} /></Button></div>
  </form>
}

function Overview({ overview, quotes, setTab }) {
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={Package} label="Published products" value={overview?.counts?.products} tone="sky" />
      <StatCard icon={Building2} label="Active categories" value={overview?.counts?.categories} tone="violet" />
      <StatCard icon={ClipboardList} label="New quote requests" value={overview?.counts?.newQuotes} tone="amber" />
      <StatCard icon={Mail} label="New contact messages" value={overview?.counts?.newMessages} tone="emerald" />
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.3fr_.7fr]">
      <Card className="overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Recent quote requests</h2><p className="mt-1 text-xs text-slate-400">Latest enquiries submitted from the website.</p></div><Button size="sm" variant="outline" onClick={() => setTab('quotes')}>View all <ArrowUpRight size={14} /></Button></div>
        {quotes.slice(0, 5).length ? <div className="table-wrap"><table className="table-base"><thead><tr><th>Company</th><th>Contact</th><th>Phone</th><th>Status</th><th>Date</th></tr></thead><tbody>{quotes.slice(0, 5).map((q) => <tr key={q.id}><td className="font-bold">{q.company_name}</td><td>{q.contact_name}</td><td>{q.phone}</td><td><StatusBadge status={q.status} /></td><td>{formatDate(q.created_at, 'en')}</td></tr>)}</tbody></table></div> : <div className="p-10 text-center text-sm text-slate-400">No quote requests yet.</div>}
      </Card>
      <Card className="p-6"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><ShieldCheck size={21} /></span><div><h2 className="font-extrabold text-slate-900 dark:text-white">Storage status</h2><p className="text-xs text-slate-400">Image upload destination</p></div></div>
        <div className="mt-6 rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Storage driver</span><Badge variant={overview?.storage?.configured ? 'success' : 'warning'}>{overview?.storage?.driver || 'local'}</Badge></div><p className="mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">{overview?.storage?.configured ? 'Cloudflare R2 credentials are configured. Uploaded images are stored in your R2 bucket.' : 'R2 is not configured. Images are currently saved in the local server storage folder.'}</p></div>
        <Button variant="outline" className="mt-4 w-full" onClick={() => setTab('settings')}>Manage website settings <Settings size={15} /></Button>
      </Card>
    </div>
  </div>
}

function ProductsTable({ products, categories, onEdit, onAdd, onDelete }) {
  const [query, setQuery] = useState('')
  const filtered = products.filter((p) => `${p.name_ar} ${p.name_en}`.toLowerCase().includes(query.toLowerCase()))
  return <Card className="overflow-hidden"><div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center dark:border-slate-800"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Product catalogue</h2><p className="mt-1 text-xs text-slate-400">Manage bilingual product details, images and visibility.</p></div><div className="flex flex-wrap gap-2"><div className="relative"><Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="h-10 w-52 ps-9" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} /></div><Button onClick={onAdd} size="sm"><Plus size={15} /> Add product</Button></div></div>
    <div className="table-wrap"><table className="table-base"><thead><tr><th>Product</th><th>Category</th><th>Featured</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{filtered.map((p) => <tr key={p.id}><td><div className="flex items-center gap-3"><div className="h-11 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">{p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}</div><div><p className="max-w-[190px] truncate font-bold text-slate-800 dark:text-slate-100">{p.name_en}</p><p className="mt-1 max-w-[190px] truncate text-[11px] text-slate-400">{p.name_ar}</p></div></div></td><td>{p.category_name_en || '—'}</td><td>{p.featured ? <Badge variant="success">Featured</Badge> : <span className="text-xs text-slate-400">—</span>}</td><td><Badge variant={p.active ? 'success' : 'muted'}>{p.active ? 'Published' : 'Hidden'}</Badge></td><td>{formatDate(p.updated_at, 'en')}</td><td><div className="flex items-center gap-1"><Button size="icon" variant="ghost" onClick={() => onEdit(p)} aria-label="Edit"><Pencil size={15} /></Button><Button size="icon" variant="ghost" className="text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950" onClick={() => onDelete(p)} aria-label="Delete"><Trash2 size={15} /></Button></div></td></tr>)}</tbody></table></div>
    {!filtered.length && <div className="p-10 text-center text-sm text-slate-400">No products found.</div>}
  </Card>
}

function CategoriesTable({ categories, onEdit, onAdd, onDelete }) {
  return <Card className="overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Product categories</h2><p className="mt-1 text-xs text-slate-400">Organize the catalogue into bilingual categories.</p></div><Button onClick={onAdd} size="sm"><Plus size={15} /> Add category</Button></div><div className="table-wrap"><table className="table-base"><thead><tr><th>Category</th><th>Slug</th><th>Products</th><th>Status</th><th>Actions</th></tr></thead><tbody>{categories.map((c) => <tr key={c.id}><td><div className="flex items-center gap-3"><div className="h-10 w-12 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">{c.image_url && <img src={c.image_url} alt="" className="h-full w-full object-cover" />}</div><div><p className="font-bold text-slate-800 dark:text-slate-100">{c.name_en}</p><p className="mt-1 text-[11px] text-slate-400">{c.name_ar}</p></div></div></td><td className="font-mono text-xs">{c.slug}</td><td>{c.product_count || 0}</td><td><Badge variant={c.active ? 'success' : 'muted'}>{c.active ? 'Published' : 'Hidden'}</Badge></td><td><div className="flex gap-1"><Button size="icon" variant="ghost" onClick={() => onEdit(c)}><Pencil size={15} /></Button><Button size="icon" variant="ghost" className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => onDelete(c)}><Trash2 size={15} /></Button></div></td></tr>)}</tbody></table></div></Card>
}

function QuotesTable({ quotes, onStatus }) {
  const [query, setQuery] = useState('')
  const filtered = quotes.filter((q) => `${q.company_name} ${q.contact_name} ${q.phone} ${q.email}`.toLowerCase().includes(query.toLowerCase()))
  return <Card className="overflow-hidden"><div className="border-b border-slate-100 p-5 dark:border-slate-800"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Quote requests</h2><p className="mt-1 text-xs text-slate-400">Review submitted product and supply requirements.</p></div><div className="relative"><Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="h-10 w-56 ps-9" placeholder="Search enquiries" value={query} onChange={(e) => setQuery(e.target.value)} /></div></div></div>
    <div className="table-wrap"><table className="table-base"><thead><tr><th>Organization</th><th>Contact</th><th>Phone / Email</th><th>Requested products</th><th>Status</th><th>Created</th></tr></thead><tbody>{filtered.map((q) => <tr key={q.id}><td><p className="font-bold">{q.company_name}</p><p className="mt-1 text-[11px] text-slate-400">{q.organization_type} · {q.city}</p></td><td>{q.contact_name}</td><td><p>{q.phone}</p><a className="mt-1 block text-[11px] text-sky-700 dark:text-sky-300" href={`mailto:${q.email}`}>{q.email}</a></td><td><div className="max-w-[210px] whitespace-pre-wrap text-xs leading-5">{q.products}</div>{q.quantities && <p className="mt-1 max-w-[210px] text-[10px] text-slate-400">Qty: {q.quantities}</p>}</td><td><Select className="h-9 min-w-32 text-xs" value={q.status} onChange={(e) => onStatus(q.id, e.target.value)}>{statusOptions.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</Select></td><td>{formatDate(q.created_at, 'en')}</td></tr>)}</tbody></table></div>
    {!filtered.length && <div className="p-10 text-center text-sm text-slate-400">No quote requests found.</div>}
  </Card>
}

function ContactsTable({ contacts, onStatus }) {
  return <Card className="overflow-hidden"><div className="border-b border-slate-100 p-5 dark:border-slate-800"><h2 className="font-extrabold text-slate-900 dark:text-white">Contact messages</h2><p className="mt-1 text-xs text-slate-400">Messages submitted through the public contact form.</p></div><div className="table-wrap"><table className="table-base"><thead><tr><th>Sender</th><th>Phone / Email</th><th>Subject</th><th>Message</th><th>Status</th><th>Date</th></tr></thead><tbody>{contacts.map((c) => <tr key={c.id}><td className="font-bold">{c.name}</td><td><p>{c.phone || '—'}</p><a className="mt-1 block text-[11px] text-sky-700 dark:text-sky-300" href={`mailto:${c.email}`}>{c.email}</a></td><td>{c.subject || '—'}</td><td><p className="max-w-[230px] whitespace-pre-wrap text-xs leading-5">{c.message}</p></td><td><Select className="h-9 min-w-28 text-xs" value={c.status} onChange={(e) => onStatus(c.id, e.target.value)}>{['new', 'read', 'replied', 'archived'].map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</Select></td><td>{formatDate(c.created_at, 'en')}</td></tr>)}</tbody></table></div>{!contacts.length && <div className="p-10 text-center text-sm text-slate-400">No contact messages yet.</div>}</Card>
}

function SecurityPage({ onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const submit = async (e) => { e.preventDefault(); setSaving(true); try { await api.post('/admin/change-password', { currentPassword, newPassword }); toast.success('Password changed. Please sign in again.'); setCurrentPassword(''); setNewPassword(''); onPasswordChanged() } catch (error) { toast.error(error.message) } finally { setSaving(false) } }
  return <Card className="max-w-2xl p-6"><div className="mb-6 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Shield size={21} /></span><div><h2 className="font-extrabold text-slate-900 dark:text-white">Administrator security</h2><p className="mt-1 text-xs text-slate-400">Change the password used to access this dashboard.</p></div></div><form onSubmit={submit} className="space-y-4"><Field label="Current password" required><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></Field><Field label="New password" required hint="Use at least 12 characters."><Input type="password" minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></Field><Button type="submit" disabled={saving}>{saving ? 'Updating...' : 'Update password'} <ShieldCheck size={15} /></Button></form></Card>
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { theme, setTheme, setSite } = useApp()
  const [active, setActive] = useState('overview')
  const [user, setUser] = useState(null)
  const [overview, setOverview] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [quotes, setQuotes] = useState([])
  const [contacts, setContacts] = useState([])
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [productEditor, setProductEditor] = useState(null)
  const [categoryEditor, setCategoryEditor] = useState(null)

  const loadAll = useCallback(async () => {
    const [overviewData, productsData, categoriesData, quotesData, contactsData, settingsData] = await Promise.all([
      api.get('/admin/overview'), api.get('/admin/products'), api.get('/admin/categories'), api.get('/admin/quotes'), api.get('/admin/contacts'), api.get('/admin/site'),
    ])
    setOverview(overviewData); setProducts(productsData); setCategories(categoriesData); setQuotes(quotesData); setContacts(contactsData); setSettings(settingsData)
    return settingsData
  }, [])

  useEffect(() => {
    if (!localStorage.getItem('medsupply-admin-token')) { navigate('/admin/login', { replace: true }); return }
    Promise.all([api.get('/admin/me'), loadAll()]).then(([me]) => setUser(me.user)).catch((error) => {
      localStorage.removeItem('medsupply-admin-token'); toast.error(error.message); navigate('/admin/login', { replace: true })
    }).finally(() => setLoading(false))
  }, [navigate, loadAll])

  const reload = async () => { try { await loadAll() } catch (error) { toast.error(error.message) } }
  const logout = () => { localStorage.removeItem('medsupply-admin-token'); navigate('/admin/login', { replace: true }) }
  const updateQuoteStatus = async (id, status) => { try { await api.patch(`/admin/quotes/${id}`, { status }); setQuotes((prev) => prev.map((q) => q.id === id ? { ...q, status } : q)); reload() } catch (e) { toast.error(e.message) } }
  const updateContactStatus = async (id, status) => { try { await api.patch(`/admin/contacts/${id}`, { status }); setContacts((prev) => prev.map((c) => c.id === id ? { ...c, status } : c)); reload() } catch (e) { toast.error(e.message) } }
  const deleteProduct = async (p) => { if (!window.confirm(`Delete “${p.name_en}”? This cannot be undone.`)) return; try { await api.delete(`/admin/products/${p.id}`); toast.success('Product deleted.'); reload() } catch (e) { toast.error(e.message) } }
  const deleteCategory = async (c) => { if (!window.confirm(`Delete category “${c.name_en}”? Products will become uncategorized.`)) return; try { await api.delete(`/admin/categories/${c.id}`); toast.success('Category deleted.'); reload() } catch (e) { toast.error(e.message) } }
  const onSettingsSaved = (next) => { setSettings(next); setSite(next) }

  const navItems = useMemo(() => [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'categories', label: 'Categories', icon: Building2, count: categories.length },
    { id: 'quotes', label: 'Quote requests', icon: ClipboardList, count: quotes.filter((q) => q.status === 'new').length },
    { id: 'contacts', label: 'Contact messages', icon: Mail, count: contacts.filter((c) => c.status === 'new').length },
    { id: 'settings', label: 'Website settings', icon: Settings },
    { id: 'security', label: 'Security', icon: Shield },
  ], [products, categories, quotes, contacts])

  const pageInfo = {
    overview: ['Overview', 'A quick view of your website activity.'],
    products: ['Products', 'Manage the public product catalogue.'],
    categories: ['Categories', 'Manage product catalogue categories.'],
    quotes: ['Quote requests', 'Review and update incoming B2B enquiries.'],
    contacts: ['Contact messages', 'Manage messages sent through the website.'],
    settings: ['Website settings', 'Update company details, brand assets and contact information.'],
    security: ['Security', 'Protect access to your administrator account.'],
  }

  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950">Loading administrator workspace...</div>

  return <div dir="ltr" className="min-h-screen bg-slate-50 dark:bg-slate-950">
    <aside className="fixed inset-y-0 start-0 z-40 hidden w-[250px] flex-col border-e border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:flex">
      <div className="flex items-center gap-3 px-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-800 text-white"><Activity size={21} /></span><div><p className="text-sm font-black text-slate-900 dark:text-white">Medical Supplies</p><p className="text-[10px] text-slate-400">ADMIN WORKSPACE</p></div></div>
      <div className="mt-9 px-3 text-[10px] font-extrabold tracking-[.16em] text-slate-400">MANAGEMENT</div>
      <nav className="mt-3 flex-1 space-y-1">{navItems.map(({ id, label, icon: Icon, count }) => <button key={id} onClick={() => setActive(id)} className={`admin-sidebar-link w-full ${active === id ? 'active' : ''}`}><Icon size={17} /><span className="flex-1 text-start">{label}</span>{count > 0 && <span className="min-w-5 rounded-full bg-slate-100 px-1.5 py-0.5 text-center text-[10px] font-bold text-slate-500 dark:bg-slate-800">{count}</span>}</button>)}</nav>
      <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200"><ShieldCheck size={16} /></span><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800 dark:text-white">{user?.email}</p><p className="text-[10px] text-slate-400">Administrator</p></div></div><button onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-slate-500 hover:bg-white hover:text-rose-600 dark:hover:bg-slate-700"><LogOut size={14} /> Sign out</button></div>
    </aside>

    <div className="min-h-screen lg:ps-[250px]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-7">
          <div><div className="text-[10px] font-bold tracking-[.15em] text-sky-700 dark:text-sky-300">MEDICAL SUPPLIES / ADMIN</div><h1 className="mt-1 text-lg font-black text-slate-900 dark:text-white">{pageInfo[active][0]}</h1></div>
          <div className="flex items-center gap-2"><a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 sm:inline-flex">View website <ArrowUpRight size={14} /></a><Button variant="outline" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</Button><Button variant="ghost" size="icon" className="lg:hidden" onClick={logout} aria-label="Sign out"><LogOut size={17} /></Button></div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 dark:border-slate-800 lg:hidden">{navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActive(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${active === id ? 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300' : 'text-slate-500'}`}><Icon size={14} />{label}</button>)}</div>
      </header>

      <main className="space-y-6 p-4 sm:p-7">
        <div className="flex items-center justify-between gap-3"><p className="text-xs text-slate-400">{pageInfo[active][1]}</p><Button size="sm" variant="ghost" onClick={reload}><RefreshCw size={14} /> Refresh data</Button></div>
        {active === 'overview' && <Overview overview={overview} quotes={quotes} setTab={setActive} />}
        {active === 'products' && <ProductsTable products={products} categories={categories} onAdd={() => setProductEditor({})} onEdit={(p) => setProductEditor(p)} onDelete={deleteProduct} />}
        {active === 'categories' && <CategoriesTable categories={categories} onAdd={() => setCategoryEditor({})} onEdit={(c) => setCategoryEditor(c)} onDelete={deleteCategory} />}
        {active === 'quotes' && <QuotesTable quotes={quotes} onStatus={updateQuoteStatus} />}
        {active === 'contacts' && <ContactsTable contacts={contacts} onStatus={updateContactStatus} />}
        {active === 'settings' && settings && <SettingsPage settings={settings} onSaved={onSettingsSaved} />}
        {active === 'security' && <SecurityPage onPasswordChanged={logout} />}
      </main>
    </div>

    {productEditor && <ProductEditor initial={productEditor.id ? productEditor : null} categories={categories} onClose={() => setProductEditor(null)} onSaved={() => { setProductEditor(null); reload() }} />}
    {categoryEditor && <CategoryEditor initial={categoryEditor.id ? categoryEditor : null} onClose={() => setCategoryEditor(null)} onSaved={() => { setCategoryEditor(null); reload() }} />}
  </div>
}
