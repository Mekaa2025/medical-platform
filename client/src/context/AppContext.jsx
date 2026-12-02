import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'

const AppContext = createContext(null)

const translations = {
  ar: {
    home: 'الرئيسية', about: 'من نحن', products: 'المنتجات', industries: 'القطاعات التي نخدمها', quote: 'طلب عرض سعر', contact: 'اتصل بنا',
    explore: 'استعرض المنتجات', requestQuote: 'اطلب عرض سعر', learnMore: 'اعرف المزيد', viewDetails: 'عرض التفاصيل', allProducts: 'جميع المنتجات',
    featuredCategories: 'تصفح حسب التصنيف', categoriesSubtitle: 'مجموعة متنوعة من الفئات التي تغطي احتياجات المنشآت الطبية.', featuredProducts: 'منتجات مختارة',
    featuredProductsSubtitle: 'نماذج من المنتجات المتاحة ضمن كتالوج التوريدات الطبية.', whyUs: 'لماذا تختارنا؟', whySubtitle: 'تجربة توريد واضحة تساعد مؤسستك على الوصول إلى احتياجاتها.',
    industriesTitle: 'نخدم مختلف قطاعات الرعاية الصحية', industriesSubtitle: 'حلول توريد مصممة لتلبية احتياجات الجهات الطبية بمختلف أحجامها.',
    ctaTitle: 'هل تبحث عن مورد للمستلزمات الطبية؟', ctaSubtitle: 'شاركنا قائمة احتياجاتك وسيتواصل معك فريق المبيعات لمناقشة التفاصيل والكميات.',
    noPrices: 'الأسعار وعروض التوريد حسب المنتج والكميات المطلوبة.', requestInfo: 'اطلب عرض سعر لهذا المنتج', search: 'ابحث عن منتج...', category: 'التصنيف', allCategories: 'كل التصنيفات',
    results: 'نتائج البحث', noProducts: 'لا توجد منتجات مطابقة لبحثك.', noProductsHint: 'جرّب تغيير كلمات البحث أو اختيار تصنيف آخر.',
    aboutTitle: 'شريك توريد يضع احتياجات مؤسستك أولاً', aboutSubtitle: 'نعمل على تسهيل وصول المنشآت الطبية إلى الأدوات والمستلزمات التي تحتاج إليها.',
    aboutVision: 'رؤيتنا', aboutMission: 'رسالتنا', aboutGoals: 'أهدافنا',
    submit: 'إرسال الطلب', sendMessage: 'إرسال الرسالة', name: 'الاسم', companyName: 'اسم الشركة أو المؤسسة', contactName: 'اسم الشخص المسؤول',
    organizationType: 'نوع المؤسسة', phone: 'رقم الهاتف', email: 'البريد الإلكتروني', city: 'المدينة والمحافظة', requestedProducts: 'المنتجات المطلوبة',
    quantities: 'الكميات المطلوبة', notes: 'تفاصيل إضافية أو ملاحظات', message: 'الرسالة', subject: 'موضوع الرسالة',
    selectType: 'اختر نوع المؤسسة', hospital: 'مستشفى', clinic: 'عيادة', medicalCenter: 'مركز طبي', laboratory: 'معمل تحاليل', company: 'شركة', other: 'أخرى',
    contactIntro: 'يسعدنا استقبال استفساراتك ومناقشة احتياجات التوريد الخاصة بمؤسستك.', contactDetails: 'بيانات التواصل', workingHours: 'مواعيد العمل', address: 'العنوان',
    phoneLabel: 'الهاتف', emailLabel: 'البريد الإلكتروني', whatsapp: 'تواصل عبر واتساب', productSpecifications: 'المواصفات الفنية', productUses: 'الاستخدامات', relatedProducts: 'منتجات ذات صلة',
    backToProducts: 'العودة إلى المنتجات', sendQuoteFor: 'طلب عرض سعر للمنتج', categoryLabel: 'التصنيف', productNotFound: 'المنتج غير موجود.',
    footerText: 'حلول توريد طبية للمستشفيات والعيادات والمراكز الطبية.', quickLinks: 'روابط سريعة', followUs: 'تابعنا', rights: 'جميع الحقوق محفوظة.',
    wholesale: 'توريد بالجملة', variety: 'تنوع في المنتجات', pricing: 'عروض أسعار حسب الكميات', communication: 'سهولة التواصل', quality: 'الاهتمام بجودة المنتجات', flexibility: 'حلول مرنة للتوريد',
    wholesaleDesc: 'التعامل مع المستشفيات والعيادات والمؤسسات الطبية.', varietyDesc: 'تصنيفات متعددة لتسهيل الوصول إلى احتياجاتك.', pricingDesc: 'تسعير تجاري يراعي الكميات ومتطلبات التوريد.', communicationDesc: 'قنوات مباشرة للاستفسار ومتابعة الطلبات.', qualityDesc: 'الاهتمام بوضوح مواصفات المنتجات قبل التوريد.', flexibilityDesc: 'مناقشة احتياجات كل مؤسسة وفق طبيعة عملها.',
    hospitalsDesc: 'توفير احتياجات الأقسام الطبية والتشغيلية وفق قوائم التوريد.', clinicsDesc: 'مستلزمات وأدوات تدعم العمل اليومي داخل العيادات.', centersDesc: 'توريد متنوع للمراكز والمجمعات الطبية.', labsDesc: 'مستهلكات وأدوات للمعامل ومراكز التحاليل.', companiesDesc: 'تعاون في توريد المنتجات الطبية وفق احتياجات الشركات والمؤسسات.',
    required: 'هذا الحقل مطلوب.', successQuote: 'تم استلام طلب عرض السعر بنجاح. سيتواصل معك فريقنا لمتابعة التفاصيل.', successContact: 'تم إرسال رسالتك بنجاح. شكرًا لتواصلك معنا.',
    loading: 'جارٍ التحميل...', sendAnother: 'إرسال طلب آخر', notFound: 'الصفحة غير موجودة', returnHome: 'العودة للرئيسية',
    admin: 'لوحة التحكم', adminLogin: 'تسجيل دخول الإدارة',
  },
  en: {
    home: 'Home', about: 'About Us', products: 'Products', industries: 'Industries We Serve', quote: 'Request a Quote', contact: 'Contact Us',
    explore: 'Explore Products', requestQuote: 'Request a Quote', learnMore: 'Learn More', viewDetails: 'View Details', allProducts: 'All Products',
    featuredCategories: 'Browse by Category', categoriesSubtitle: 'Explore product groups designed around healthcare facility needs.', featuredProducts: 'Featured Products',
    featuredProductsSubtitle: 'A selection of products from our medical supply catalogue.', whyUs: 'Why Choose Us?', whySubtitle: 'A clear supply experience that helps your organization source what it needs.',
    industriesTitle: 'Supporting Healthcare Across Multiple Sectors', industriesSubtitle: 'Supply solutions for healthcare organizations of different sizes and specialties.',
    ctaTitle: 'Looking for a medical supplies partner?', ctaSubtitle: 'Share your requirements and our sales team will follow up to discuss products and quantities.',
    noPrices: 'Pricing and supply quotations depend on products and requested quantities.', requestInfo: 'Request a Quote for This Product', search: 'Search products...', category: 'Category', allCategories: 'All categories',
    results: 'Search results', noProducts: 'No products match your search.', noProductsHint: 'Try a different search term or select another category.',
    aboutTitle: 'A Supply Partner Focused on Your Organization', aboutSubtitle: 'We make it easier for healthcare facilities to source the medical equipment and supplies they need.',
    aboutVision: 'Our Vision', aboutMission: 'Our Mission', aboutGoals: 'Our Goals',
    submit: 'Submit Request', sendMessage: 'Send Message', name: 'Name', companyName: 'Company / Organization Name', contactName: 'Contact Person',
    organizationType: 'Organization Type', phone: 'Phone Number', email: 'Email Address', city: 'City & Governorate', requestedProducts: 'Required Products',
    quantities: 'Required Quantities', notes: 'Additional Details / Notes', message: 'Message', subject: 'Subject',
    selectType: 'Select organization type', hospital: 'Hospital', clinic: 'Clinic', medicalCenter: 'Medical Center', laboratory: 'Laboratory', company: 'Company', other: 'Other',
    contactIntro: 'We welcome your questions and would be glad to discuss your organization’s supply requirements.', contactDetails: 'Contact Details', workingHours: 'Working Hours', address: 'Address',
    phoneLabel: 'Phone', emailLabel: 'Email', whatsapp: 'Chat on WhatsApp', productSpecifications: 'Specifications', productUses: 'Typical Uses', relatedProducts: 'Related Products',
    backToProducts: 'Back to Products', sendQuoteFor: 'Request a Quote for This Product', categoryLabel: 'Category', productNotFound: 'Product not found.',
    footerText: 'Medical supply solutions for hospitals, clinics and healthcare centers.', quickLinks: 'Quick Links', followUs: 'Follow Us', rights: 'All rights reserved.',
    wholesale: 'Wholesale Supply', variety: 'Broad Product Range', pricing: 'Quantity-Based Quotations', communication: 'Direct Communication', quality: 'Product Quality Focus', flexibility: 'Flexible Supply Solutions',
    wholesaleDesc: 'Serving hospitals, clinics and healthcare organizations.', varietyDesc: 'Multiple categories make it easier to find what you need.', pricingDesc: 'Commercial quotations based on quantities and supply requirements.', communicationDesc: 'Direct channels for product inquiries and order follow-up.', qualityDesc: 'Clear product specifications before confirming supply.', flexibilityDesc: 'Discussing each organization’s needs and operating context.',
    hospitalsDesc: 'Supply for clinical departments and operational requirements.', clinicsDesc: 'Equipment and consumables for everyday clinic operations.', centersDesc: 'A varied supply catalogue for medical centers and complexes.', labsDesc: 'Consumables and tools for laboratories and diagnostic centers.', companiesDesc: 'Medical product supply in line with company and institution requirements.',
    required: 'This field is required.', successQuote: 'Your quote request has been received. Our team will contact you to discuss the details.', successContact: 'Your message was sent successfully. Thank you for contacting us.',
    loading: 'Loading...', sendAnother: 'Send another request', notFound: 'Page not found', returnHome: 'Back to Home',
    admin: 'Admin Dashboard', adminLogin: 'Admin Sign In',
  },
}

const fallbackSettings = {
  companyNameAr: 'اسم الشركة الطبية', companyNameEn: 'Medical Supplies Company', taglineAr: 'مستلزمات ومعدات طبية بالجملة في مصر', taglineEn: 'Wholesale medical supplies & equipment in Egypt',
  descriptionAr: 'نساعد المؤسسات الطبية في مصر على الوصول إلى احتياجاتها من الأدوات والمستلزمات الطبية.', descriptionEn: 'We help healthcare organizations across Egypt source the medical supplies and equipment they need.',
  heroTitleAr: 'شريكك الموثوق في توريد المستلزمات الطبية', heroTitleEn: 'Your trusted partner for medical supplies',
  heroDescriptionAr: 'نوفر للمستشفيات والعيادات والمراكز الطبية مجموعة متنوعة من الأدوات والمستلزمات الطبية.', heroDescriptionEn: 'A broad range of medical equipment and consumables for hospitals, clinics and healthcare facilities.',
  heroImage: '', aboutImage: '',
  aboutPageTitleAr: 'شريك توريد يضع احتياجات مؤسستك أولاً', aboutPageTitleEn: 'A Supply Partner Focused on Your Organization',
  aboutPageSubtitleAr: 'نعمل على تسهيل وصول المنشآت الطبية إلى الأدوات والمستلزمات التي تحتاج إليها.', aboutPageSubtitleEn: 'We make it easier for healthcare facilities to source the medical equipment and supplies they need.',
  aboutVisionAr: 'أن نكون جهة توريد يعتمد عليها شركاؤنا في الوصول إلى احتياجاتهم من المستلزمات والأدوات الطبية.', aboutVisionEn: 'To be a dependable supply partner helping healthcare organizations access the medical products they need.',
  aboutMissionAr: 'تسهيل عملية توريد المنتجات الطبية من خلال تنوع الخيارات ووضوح المواصفات والتواصل المباشر.', aboutMissionEn: 'To simplify medical sourcing through product variety, clear specifications and direct communication.',
  aboutGoalsAr: 'بناء علاقات تجارية طويلة الأمد وتقديم تجربة استجابة مرنة تراعي متطلبات كل مؤسسة.', aboutGoalsEn: 'To build long-term business relationships and provide a responsive experience shaped around each organization.',
  industriesIntroAr: 'حلول توريد مصممة لتلبية احتياجات الجهات الطبية بمختلف أحجامها وتخصصاتها.', industriesIntroEn: 'Supply solutions for healthcare organizations of different sizes and specialties.',
  whyUsSubtitleAr: 'تجربة توريد واضحة تساعد مؤسستك على الوصول إلى احتياجاتها.', whyUsSubtitleEn: 'A clear supply experience that helps your organization source what it needs.',
  ctaTitleAr: 'هل تبحث عن مورد للمستلزمات الطبية؟', ctaTitleEn: 'Looking for a medical supplies partner?',
  ctaSubtitleAr: 'شاركنا قائمة احتياجاتك وسيتواصل معك فريق المبيعات لمناقشة التفاصيل والكميات.', ctaSubtitleEn: 'Share your requirements and our sales team will follow up to discuss products and quantities.',
  logoImage: '', phone: '', whatsapp: '', email: '', addressAr: '', addressEn: '', city: 'Egypt',
  workingHoursAr: '', workingHoursEn: '', facebook: '', instagram: '', linkedin: '', mapUrl: '', footerNoteAr: '', footerNoteEn: '',
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('medsupply-lang') || 'ar')
  const [theme, setTheme] = useState(localStorage.getItem('medsupply-theme') || 'light')
  const [site, setSite] = useState(fallbackSettings)
  const [categories, setCategories] = useState([])
  const [siteLoading, setSiteLoading] = useState(true)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('medsupply-lang', lang)
  }, [lang])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('medsupply-theme', theme)
  }, [theme])

  useEffect(() => {
    Promise.allSettled([api.get('/site'), api.get('/categories')]).then(([siteResult, categoriesResult]) => {
      if (siteResult.status === 'fulfilled') setSite({ ...fallbackSettings, ...siteResult.value })
      if (categoriesResult.status === 'fulfilled') setCategories(categoriesResult.value)
      setSiteLoading(false)
    })
  }, [])

  const value = useMemo(() => ({
    lang, setLang, theme, setTheme, site, setSite, categories, setCategories, siteLoading,
    t: (key) => translations[lang]?.[key] || translations.en[key] || key,
    isRTL: lang === 'ar',
  }), [lang, theme, site, categories, siteLoading])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}
