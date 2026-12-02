import { Router } from 'express'
import { z } from 'zod'
import { db, getSettings, timestamp } from '../db/database.js'
import { parseJson } from '../utils/slugify.js'
import { notifyCompany, sendCrmEvent } from '../services/notifications.js'
import { readImage } from '../services/storage.js'

const router = Router()

function mapProduct(row) {
  if (!row) return null
  return {
    ...row,
    featured: Boolean(row.featured),
    active: Boolean(row.active),
    specifications: parseJson(row.specifications_json, []),
    specifications_json: undefined,
  }
}

router.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))
router.get('/site', (req, res) => res.json(getSettings()))

router.get('/categories', (req, res) => {
  const rows = db.prepare(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.active = 1
    WHERE c.active = 1
    GROUP BY c.id ORDER BY c.sort_order ASC, c.name_en ASC
  `).all()
  res.json(rows.map((row) => ({ ...row, active: Boolean(row.active) })))
})

router.get('/products', (req, res) => {
  const page = Math.max(1, Math.min(1000, Number.parseInt(req.query.page || '1', 10) || 1))
  const limit = Math.max(1, Math.min(48, Number.parseInt(req.query.limit || '12', 10) || 12))
  const search = String(req.query.q || '').trim().slice(0, 100)
  const category = String(req.query.category || '').trim().slice(0, 80)
  const featured = req.query.featured === 'true'
  const where = ['p.active = 1']
  const params = []
  if (search) {
    where.push('(p.name_ar LIKE ? OR p.name_en LIKE ? OR p.description_ar LIKE ? OR p.description_en LIKE ?)')
    const value = `%${search}%`
    params.push(value, value, value, value)
  }
  if (category) {
    where.push('c.slug = ?')
    params.push(category)
  }
  if (featured) where.push('p.featured = 1')
  const whereSql = where.join(' AND ')
  const total = db.prepare(`SELECT COUNT(*) AS count FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`).get(...params).count
  const rows = db.prepare(`
    SELECT p.*, c.slug AS category_slug, c.name_ar AS category_name_ar, c.name_en AS category_name_en
    FROM products p LEFT JOIN categories c ON c.id = p.category_id
    WHERE ${whereSql}
    ORDER BY p.featured DESC, p.updated_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, (page - 1) * limit)
  res.json({ items: rows.map(mapProduct), pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
})

router.get('/products/:slug', (req, res) => {
  const row = db.prepare(`
    SELECT p.*, c.slug AS category_slug, c.name_ar AS category_name_ar, c.name_en AS category_name_en
    FROM products p LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.slug = ? AND p.active = 1
  `).get(req.params.slug)
  if (!row) return res.status(404).json({ message: 'Product not found.' })
  res.json(mapProduct(row))
})

router.get('/media', async (req, res, next) => {
  try {
    const key = String(req.query.key || '')
    if (!key || key.length > 500) return res.status(400).end()
    const media = await readImage(key)
    if (!media) return res.status(404).end()
    res.setHeader('Content-Type', media.contentType)
    res.setHeader('Cache-Control', 'public, max-age=3600')
    if (media.size) res.setHeader('Content-Length', media.size)
    media.stream.on('error', next)
    media.stream.pipe(res)
  } catch (error) {
    next(error)
  }
})

const quoteSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(120),
  organizationType: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(180),
  city: z.string().trim().min(2).max(100),
  products: z.string().trim().min(2).max(5000),
  quantities: z.string().trim().max(3000).optional().default(''),
  notes: z.string().trim().max(5000).optional().default(''),
  website: z.string().optional().default(''),
})

router.post('/quotes', async (req, res, next) => {
  try {
    const parsed = quoteSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Please review the required fields.', errors: parsed.error.flatten().fieldErrors })
    if (parsed.data.website) return res.status(201).json({ message: 'Your request has been received.' })
    const data = parsed.data
    const createdAt = timestamp()
    const result = db.prepare(`INSERT INTO quote_requests
      (company_name, contact_name, organization_type, phone, email, city, products, quantities, notes, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`)
      .run(data.companyName, data.contactName, data.organizationType, data.phone, data.email, data.city, data.products, data.quantities, data.notes, createdAt, createdAt)
    const payload = { id: result.lastInsertRowid, ...data, website: undefined, status: 'new', createdAt }
    await Promise.allSettled([
      notifyCompany('New medical supply quote request', `Company: ${data.companyName}\nContact: ${data.contactName}\nPhone: ${data.phone}\nEmail: ${data.email}\nProducts: ${data.products}\nQuantities: ${data.quantities}\nNotes: ${data.notes}`),
      sendCrmEvent('quote.created', payload),
    ])
    res.status(201).json({ message: 'Your quote request has been received successfully.', id: result.lastInsertRowid })
  } catch (error) {
    next(error)
  }
})

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().default(''),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().max(180).optional().default(''),
  message: z.string().trim().min(5).max(5000),
  website: z.string().optional().default(''),
})

router.post('/contact', async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Please review the required fields.', errors: parsed.error.flatten().fieldErrors })
    if (parsed.data.website) return res.status(201).json({ message: 'Your message has been received.' })
    const data = parsed.data
    const createdAt = timestamp()
    const result = db.prepare(`INSERT INTO contact_messages (name, phone, email, subject, message, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'new', ?, ?)`)
      .run(data.name, data.phone, data.email, data.subject, data.message, createdAt, createdAt)
    await Promise.allSettled([
      notifyCompany('New website contact message', `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nSubject: ${data.subject}\n\n${data.message}`),
      sendCrmEvent('contact.created', { id: result.lastInsertRowid, ...data, website: undefined, createdAt }),
    ])
    res.status(201).json({ message: 'Your message has been sent successfully.', id: result.lastInsertRowid })
  } catch (error) {
    next(error)
  }
})

export default router
