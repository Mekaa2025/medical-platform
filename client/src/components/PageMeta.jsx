import { useEffect } from 'react'
import { useApp } from '@/context/AppContext'

export function PageMeta({ title, description }) {
  const { site, lang } = useApp()
  useEffect(() => {
    const brand = lang === 'ar' ? site.companyNameAr : site.companyNameEn
    document.title = `${title} | ${brand || 'Medical Supplies'}`
    let descriptionTag = document.querySelector('meta[name="description"]')
    if (!descriptionTag) {
      descriptionTag = document.createElement('meta')
      descriptionTag.setAttribute('name', 'description')
      document.head.appendChild(descriptionTag)
    }
    descriptionTag.setAttribute('content', description || (lang === 'ar' ? site.descriptionAr : site.descriptionEn) || '')
    let ogTitle = document.querySelector('meta[property="og:title"]')
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property', 'og:title'); document.head.appendChild(ogTitle) }
    ogTitle.setAttribute('content', document.title)
    let ogDescription = document.querySelector('meta[property="og:description"]')
    if (!ogDescription) { ogDescription = document.createElement('meta'); ogDescription.setAttribute('property', 'og:description'); document.head.appendChild(ogDescription) }
    ogDescription.setAttribute('content', description || '')
    let ogType = document.querySelector('meta[property="og:type"]')
    if (!ogType) { ogType = document.createElement('meta'); ogType.setAttribute('property', 'og:type'); document.head.appendChild(ogType) }
    ogType.setAttribute('content', 'website')
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.setAttribute('rel', 'canonical'); document.head.appendChild(canonical) }
    canonical.setAttribute('href', canonicalUrl)
    let ogUrl = document.querySelector('meta[property="og:url"]')
    if (!ogUrl) { ogUrl = document.createElement('meta'); ogUrl.setAttribute('property', 'og:url'); document.head.appendChild(ogUrl) }
    ogUrl.setAttribute('content', canonicalUrl)
  }, [title, description, lang, site])
  return null
}

export function OrganizationSchema() {
  const { site, lang } = useApp()
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: lang === 'ar' ? site.companyNameAr : site.companyNameEn,
    description: lang === 'ar' ? site.descriptionAr : site.descriptionEn,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: (lang === 'ar' ? site.addressAr : site.addressEn) ? {
      '@type': 'PostalAddress',
      streetAddress: lang === 'ar' ? site.addressAr : site.addressEn,
      addressCountry: 'EG',
    } : undefined,
    areaServed: { '@type': 'Country', name: 'Egypt' },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
}
