import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import fs from 'node:fs'
import path from 'node:path'
import { env, resolveFromRoot } from '../config/env.js'

const dbPath = resolveFromRoot(env.databasePath)
fs.mkdirSync(path.dirname(dbPath), { recursive: true })

export const db = new Database(dbPath)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')
db.pragma('busy_timeout = 5000')

const now = () => new Date().toISOString()

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_ar TEXT DEFAULT '',
      description_en TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      image_key TEXT DEFAULT '',
      icon TEXT DEFAULT 'Package',
      sort_order INTEGER DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      slug TEXT NOT NULL UNIQUE,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_ar TEXT DEFAULT '',
      description_en TEXT DEFAULT '',
      specifications_json TEXT DEFAULT '[]',
      uses_ar TEXT DEFAULT '',
      uses_en TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      image_key TEXT DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS quote_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      organization_type TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      products TEXT NOT NULL,
      quantities TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      email TEXT NOT NULL,
      subject TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);
    CREATE INDEX IF NOT EXISTS idx_quotes_created ON quote_requests(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_contacts_created ON contact_messages(created_at DESC);
  `)

  const adminColumns = db.prepare('PRAGMA table_info(admin_users)').all().map((column) => column.name)
  if (!adminColumns.includes('token_version')) db.exec('ALTER TABLE admin_users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0')

  const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(env.adminEmail)
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(env.adminPassword, 12)
    db.prepare('INSERT INTO admin_users (email, password_hash, created_at) VALUES (?, ?, ?)')
      .run(env.adminEmail, hash, now())
  }

  const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count
  if (categoryCount === 0) seedCategories()

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count
  if (productCount === 0) seedProducts()

  const settingsRow = db.prepare('SELECT id FROM site_settings WHERE id = 1').get()
  if (!settingsRow) {
    db.prepare('INSERT INTO site_settings (id, data_json, updated_at) VALUES (1, ?, ?)')
      .run(JSON.stringify(defaultSettings), now())
  }
}

export const defaultSettings = {
  companyNameAr: 'اسم الشركة الطبية',
  companyNameEn: 'Medical Supplies Company',
  taglineAr: 'مستلزمات ومعدات طبية بالجملة في مصر',
  taglineEn: 'Wholesale medical supplies & equipment in Egypt',
  descriptionAr: 'نساعد المستشفيات والعيادات والمراكز الطبية في مصر على الوصول إلى احتياجاتها من الأدوات والمستلزمات الطبية من خلال تجربة توريد واضحة وسهلة.',
  descriptionEn: 'We help hospitals, clinics and healthcare facilities across Egypt source the medical supplies and equipment they need through a clear supply experience.',
  heroTitleAr: 'شريكك الموثوق في توريد المستلزمات الطبية',
  heroTitleEn: 'Your trusted partner for medical supplies',
  heroDescriptionAr: 'نوفر للمستشفيات والعيادات والمراكز الطبية في مصر مجموعة متنوعة من الأدوات والمستلزمات الطبية، مع حلول توريد تناسب احتياجات مؤسستك.',
  heroDescriptionEn: 'A broad range of medical equipment and consumables for hospitals, clinics and healthcare facilities across Egypt, with supply solutions shaped around your needs.',
  heroImage: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1500&q=85',
  aboutImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85',
  aboutPageTitleAr: 'شريك توريد يضع احتياجات مؤسستك أولاً',
  aboutPageTitleEn: 'A Supply Partner Focused on Your Organization',
  aboutPageSubtitleAr: 'نعمل على تسهيل وصول المنشآت الطبية إلى الأدوات والمستلزمات التي تحتاج إليها.',
  aboutPageSubtitleEn: 'We make it easier for healthcare facilities to source the medical equipment and supplies they need.',
  aboutVisionAr: 'أن نكون جهة توريد يعتمد عليها شركاؤنا في الوصول إلى احتياجاتهم من المستلزمات والأدوات الطبية.',
  aboutVisionEn: 'To be a dependable supply partner helping healthcare organizations access the medical products they need.',
  aboutMissionAr: 'تسهيل عملية توريد المنتجات الطبية من خلال تنوع الخيارات ووضوح المواصفات والتواصل المباشر.',
  aboutMissionEn: 'To simplify medical sourcing through product variety, clear specifications and direct communication.',
  aboutGoalsAr: 'بناء علاقات تجارية طويلة الأمد وتقديم تجربة استجابة مرنة تراعي متطلبات كل مؤسسة.',
  aboutGoalsEn: 'To build long-term business relationships and provide a responsive experience shaped around each organization.',
  industriesIntroAr: 'حلول توريد مصممة لتلبية احتياجات الجهات الطبية بمختلف أحجامها وتخصصاتها.',
  industriesIntroEn: 'Supply solutions for healthcare organizations of different sizes and specialties.',
  whyUsSubtitleAr: 'تجربة توريد واضحة تساعد مؤسستك على الوصول إلى احتياجاتها.',
  whyUsSubtitleEn: 'A clear supply experience that helps your organization source what it needs.',
  ctaTitleAr: 'هل تبحث عن مورد للمستلزمات الطبية؟',
  ctaTitleEn: 'Looking for a medical supplies partner?',
  ctaSubtitleAr: 'شاركنا قائمة احتياجاتك وسيتواصل معك فريق المبيعات لمناقشة التفاصيل والكميات.',
  ctaSubtitleEn: 'Share your requirements and our sales team will follow up to discuss products and quantities.',
  logoImage: '',
  phone: '',
  whatsapp: '',
  email: '',
  addressAr: '',
  addressEn: '',
  city: 'Egypt',
  workingHoursAr: '',
  workingHoursEn: '',
  facebook: '',
  instagram: '',
  linkedin: '',
  mapUrl: '',
  footerNoteAr: 'توريدات طبية للمؤسسات والجهات الصحية.',
  footerNoteEn: 'Medical supply solutions for healthcare organizations.',
}

function seedCategories() {
  const rows = [
    ['surgical-instruments', 'الأدوات الجراحية', 'Surgical Instruments', 'أدوات ومستلزمات مخصصة للاستخدامات الجراحية.', 'Instruments and supplies for surgical environments.', 'Stethoscope', 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=900&q=80', 1],
    ['medical-consumables', 'المستهلكات الطبية', 'Medical Consumables', 'مستلزمات للاستخدام اليومي في المنشآت الطبية.', 'Everyday-use supplies for healthcare facilities.', 'Package', 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=900&q=80', 2],
    ['diagnostic-equipment', 'أجهزة التشخيص', 'Diagnostic Equipment', 'أجهزة وأدوات القياس والفحص الطبي.', 'Equipment for medical measurement and examination.', 'Activity', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80', 3],
    ['patient-care', 'معدات رعاية المرضى', 'Patient Care Equipment', 'معدات تساعد فرق الرعاية في متابعة المرضى.', 'Equipment supporting patient care and monitoring.', 'HeartPulse', 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80', 4],
    ['hospital-supplies', 'مستلزمات المستشفيات', 'Hospital Supplies', 'احتياجات تشغيلية متنوعة للأقسام الطبية.', 'A range of operational supplies for hospital departments.', 'Hospital', 'https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=900&q=80', 5],
    ['laboratory-supplies', 'مستلزمات المعامل', 'Laboratory Supplies', 'مستهلكات وأدوات مخصصة للمعامل ومراكز التحاليل.', 'Consumables and tools for laboratories and diagnostic centers.', 'Microscope', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80', 6],
    ['ppe', 'أدوات الحماية الشخصية', 'Personal Protective Equipment', 'مستلزمات الوقاية والحماية للاستخدامات الطبية.', 'Protective equipment for healthcare environments.', 'ShieldCheck', 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=900&q=80', 7],
    ['medical-furniture', 'الأثاث الطبي', 'Medical Furniture', 'أثاث وتجهيزات للمؤسسات والمنشآت الطبية.', 'Furniture and fittings for medical facilities.', 'Bed', 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80', 8],
  ]
  const stmt = db.prepare(`INSERT INTO categories
    (slug, name_ar, name_en, description_ar, description_en, icon, image_url, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const insert = db.transaction(() => rows.forEach((r) => stmt.run(...r.slice(0, 7), r[7], now(), now())))
  insert()
}

function seedProducts() {
  const categories = Object.fromEntries(db.prepare('SELECT id, slug FROM categories').all().map((c) => [c.slug, c.id]))
  const samples = [
    { category: 'medical-consumables', slug: 'disposable-medical-gloves', ar: 'قفازات طبية للاستخدام الواحد', en: 'Disposable Medical Gloves', descAr: 'قفازات طبية للاستخدام في بيئات الرعاية الصحية. يمكن تحديد الخامة والمقاس والتعبئة حسب المتاح وطلب المؤسسة.', descEn: 'Single-use medical gloves for healthcare environments. Material, sizing and packaging can be specified according to availability and facility requirements.', image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'الاستخدام', value: 'للاستخدام الواحد' }, { label: 'المقاسات', value: 'حسب التوفر' }, { label: 'التعبئة', value: 'حسب المورد' }] },
    { category: 'diagnostic-equipment', slug: 'digital-blood-pressure-monitor', ar: 'جهاز قياس ضغط الدم الرقمي', en: 'Digital Blood Pressure Monitor', descAr: 'جهاز قياس ضغط الدم للاستخدام في العيادات ومراكز الرعاية، مع مواصفات تختلف حسب الموديل.', descEn: 'Blood pressure monitor for clinics and care facilities, with specifications varying by model.', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'نوع الجهاز', value: 'رقمي' }, { label: 'الاستخدام', value: 'قياس ضغط الدم' }] },
    { category: 'patient-care', slug: 'patient-monitoring-equipment', ar: 'معدات متابعة العلامات الحيوية', en: 'Patient Monitoring Equipment', descAr: 'معدات لمتابعة المؤشرات الحيوية للمرضى، وتتحدد الخصائص الفنية وفق الموديل المطلوب.', descEn: 'Equipment for monitoring patient vital signs. Technical features depend on the requested model.', image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'الفئة', value: 'معدات متابعة' }, { label: 'المواصفات', value: 'حسب الموديل' }] },
    { category: 'laboratory-supplies', slug: 'laboratory-consumables', ar: 'مستهلكات معملية متنوعة', en: 'General Laboratory Consumables', descAr: 'مجموعة من المستهلكات المعملية التي يمكن توريدها وفق قائمة الاحتياجات والكميات المطلوبة.', descEn: 'A selection of laboratory consumables supplied according to the requested list and quantities.', image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'الفئة', value: 'مستهلكات معملية' }, { label: 'التوريد', value: 'حسب الطلب' }] },
    { category: 'ppe', slug: 'protective-medical-gown', ar: 'رداء طبي واقٍ', en: 'Protective Medical Gown', descAr: 'رداء واقٍ للاستخدام في البيئات الطبية، وتختلف الخامة ومستوى الحماية حسب المنتج المعتمد.', descEn: 'Protective gown for healthcare environments. Material and protection level vary by selected product.', image: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'الفئة', value: 'ملابس وقاية' }, { label: 'المقاسات', value: 'حسب التوفر' }] },
    { category: 'medical-furniture', slug: 'medical-examination-bed', ar: 'سرير كشف طبي', en: 'Medical Examination Bed', descAr: 'سرير كشف للاستخدام داخل العيادات والمنشآت الطبية، مع إمكانية تحديد المواصفات المطلوبة عند طلب عرض السعر.', descEn: 'Examination bed for clinics and medical facilities. Required specifications can be provided with the quote request.', image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80', specs: [{ label: 'الفئة', value: 'أثاث طبي' }, { label: 'التجهيز', value: 'حسب الموديل' }] },
  ]
  const stmt = db.prepare(`INSERT INTO products
    (category_id, slug, name_ar, name_en, description_ar, description_en, specifications_json, image_url, featured, active, created_at, updated_at)
    VALUES (@category_id, @slug, @name_ar, @name_en, @description_ar, @description_en, @specifications_json, @image_url, @featured, 1, @created_at, @updated_at)`)
  const tx = db.transaction(() => samples.forEach((p, i) => stmt.run({
    category_id: categories[p.category], slug: p.slug, name_ar: p.ar, name_en: p.en,
    description_ar: p.descAr, description_en: p.descEn,
    specifications_json: JSON.stringify(p.specs), image_url: p.image, featured: i < 4 ? 1 : 0,
    created_at: now(), updated_at: now(),
  })))
  tx()
}

export function getSettings() {
  const row = db.prepare('SELECT data_json FROM site_settings WHERE id = 1').get()
  try {
    return { ...defaultSettings, ...JSON.parse(row?.data_json || '{}') }
  } catch {
    return { ...defaultSettings }
  }
}

export function saveSettings(data) {
  const current = getSettings()
  const next = { ...current, ...data }
  db.prepare('INSERT INTO site_settings (id, data_json, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at')
    .run(JSON.stringify(next), now())
  return next
}

export function timestamp() {
  return now()
}
