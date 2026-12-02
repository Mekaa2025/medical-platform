import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@medsupply.local')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const result = await api.post('/admin/login', { email, password })
      localStorage.setItem('medsupply-admin-token', result.token)
      toast.success('Signed in successfully.')
      navigate('/admin', { replace: true })
    } catch (error) { toast.error(error.message) }
    finally { setLoading(false) }
  }

  return <div dir="ltr" className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_1fr] dark:bg-slate-950">
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-sky-900 via-blue-900 to-indigo-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="soft-grid absolute inset-0 opacity-20" />
      <Link to="/" className="relative inline-flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10"><Activity size={25} /></span><span className="text-lg font-black">Medical Supplies</span></Link>
      <div className="relative max-w-lg"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold"><ShieldCheck size={14} /> Private administration</div><h1 className="text-4xl font-black leading-tight">Manage your catalogue. Stay close to every request.</h1><p className="mt-5 text-sm leading-8 text-sky-100/80">Update products, images, categories and company information from one secure workspace.</p></div>
      <p className="relative text-xs text-sky-100/50">© {new Date().getFullYear()} Medical Supplies Platform</p>
    </div>
    <div className="flex items-center justify-center px-5 py-12">
      <Card className="w-full max-w-md p-7 shadow-xl shadow-slate-900/5 sm:p-9">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-sky-800"><ArrowLeft size={14} /> Back to website</Link>
        <div className="mb-8"><div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300"><LockKeyhole size={25} /></div><h2 className="text-2xl font-black text-slate-950 dark:text-white">Admin sign in</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Sign in to manage your website content and quote requests.</p></div>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email address" required><Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Password" required><Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in to dashboard'}</Button>
        </form>
        <p className="mt-6 text-center text-[11px] leading-5 text-slate-400">Use the administrator credentials configured in your project .env file.</p>
      </Card>
    </div>
  </div>
}
