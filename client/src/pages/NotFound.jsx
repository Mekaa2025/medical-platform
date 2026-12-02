import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/PageMeta'

export default function NotFound() {
  const { t } = useApp()
  return <>
    <PageMeta title={t('notFound')} />
    <div className="container-shell grid min-h-[58vh] place-items-center py-20 text-center">
      <div>
        <div className="text-7xl font-black tracking-tighter text-sky-700">404</div>
        <h1 className="mt-4 text-2xl font-extrabold">{t('notFound')}</h1>
        <Button asChild className="mt-7"><Link to="/">{t('returnHome')}</Link></Button>
      </div>
    </div>
  </>
}
