import { Router } from 'express'
import multer from 'multer'
import { fileTypeFromBuffer } from 'file-type'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { db, getSettings, saveSettings, timestamp } from '../db/database.js'
import { env } from '../config/env.js'
import { requireAdmin } from '../middleware/auth.js'
import { slugify, parseJson } from '../utils/slugify.js'
import { saveImage, removeImage, storageStatus } from '../services/storage.js'

const router = Router()
const loginLimiter = new Map()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
    cb(allowed.includes(file.mimetype) ? null : Object.assign(new Error('Only JPG, PNG, WEBP, AVIF and GIF images are allowed.'), { status: 400 }), allowed.includes(file.mimetype))
  },
})

const productSchema = z.object({
  category_id: z.preprocess((value) => value === '' || value === null || value === undefined ? null : Number(value), z.number().int().positive().nullable()).optional(),
  slug: z.string().trim().max(180).optional(),
  name_ar: z.string().trim().min(2).max(180),
  name_en: z.string().trim().min(2).max(180),
  description_ar: z.string().trim().max(5000).optional().default(''),
  description_en: z.string().trim().max(5000).optional().default(''),
  specifications: z.array(z.object({ label: z.string().max(120), value: z.string().max(300) })).optional().default([]),
  uses_ar: z.string().trim().max(3000).optional().default(''),
  uses_en: z.string().trim().max(3000).optional().default(''),
  image_url: z.string().max(1000).optional().default(''),
  image_key: z.string().max(500).optional().default(''),
  featured: z.coerce.boolean().optional().default(false),
  active: z.coerce.boolean().optional().default(true),
})

const categorySchema = z.object({
  slug: z.string().trim().max(180).optional(),
  name_ar: z.string().trim().min(2).max(150),
  name_en: z.string().trim().min(2).max(150),
  description_ar: z.string().trim().max(2000).optional().default(''),
  description_en: z.string().trim().max(2000).optional().default(''),
  image_url: z.string().max(1000).optional().default(''),
  image_key: z.string().max(500).optional().default(''),
  icon: z.string().max(50).optional().default('Package'),
  sort_order: z.coerce.number().int().min(0).max(10000).optional().default(0),
  active: z.coerce.boolean().optional().default(true),
})

function productFromRow(row) {
  if (!row) return null
  return { ...row, featured: Boolean(row.featured), active: Boolean(row.active), specifications: parseJson(row.specifications_json, []), specifications_json: undefined }
}

function readProducts() {
  return db.prepare(`SELECT p.*, c.name_ar AS category_name_ar, c.name_en AS category_name_en, c.slug AS category_slug
    FROM products p LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.updated_at DESC`).all().map(productFromRow)
}

function readCategories() {
  return db.prepare(`SELECT c.*, COUNT(p.id) AS product_count FROM categories c
    LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id ORDER BY c.sort_order ASC, c.name_en ASC`)
    .all().map((row) => ({ ...row, active: Boolean(row.active) }))
}

router.post('/login', (req, res) => {
  const ip = req.ip || 'unknown'
  const attempt = loginLimiter.get(ip) || { count: 0, until: Date.now() + 15 * 60 * 1000 }
  if (Date.now() > attempt.until) {
    attempt.count = 0
    attempt.until = Date.now() + 15 * 60 * 1000
  }
  if (attempt.count >= 10) return res.status(429).json({ message: 'Too many login attempts. Try again in 15 minutes.' })

  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  const user = db.prepare('SELECT id, email, password_hash, token_version FROM admin_users WHERE email = ?').get(email)
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    attempt.count += 1
    loginLimiter.set(ip, attempt)
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }
  loginLimiter.delete(ip)
  const token = jwt.sign({ sub: String(user.id), email: user.email, ver: user.token_version || 0 }, env.jwtSecret, { expiresIn: env.jwtExpiresIn })
  res.json({ token, user: { id: user.id, email: user.email } })
})

router.use(requireAdmin)

router.get('/me', (req, res) => res.json({ user: req.admin, storage: storageStatus() }))

router.post('/change-password', (req, res) => {
  const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(128) })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'New password must be at least 12 characters.' })
  const user = db.prepare('SELECT password_hash FROM admin_users WHERE id = ?').get(req.admin.id)
  if (!bcrypt.compareSync(parsed.data.currentPassword, user.password_hash)) return res.status(400).json({ message: 'Current password is incorrect.' })
  const hash = bcrypt.hashSync(parsed.data.newPassword, 12)
  db.prepare('UPDATE admin_users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?').run(hash, req.admin.id)
  res.json({ message: 'Password updated successfully. Please sign in again.' })
})

router.get('/overview', (req, res) => {
  const counts = {
    products: db.prepare('SELECT COUNT(*) AS n FROM products WHERE active = 1').get().n,
    categories: db.prepare('SELECT COUNT(*) AS n FROM categories WHERE active = 1').get().n,
    newQuotes: db.prepare("SELECT COUNT(*) AS n FROM quote_requests WHERE status = 'new'").get().n,
    newMessages: db.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE status = 'new'").get().n,
    totalQuotes: db.prepare('SELECT COUNT(*) AS n FROM quote_requests').get().n,
  }
  const recentQuotes = db.prepare('SELECT id, company_name, contact_name, phone, status, created_at FROM quote_requests ORDER BY id DESC LIMIT 5').all()
  res.json({ counts, recentQuotes, storage: storageStatus() })
})

router.get('/products', (req, res) => res.json(readProducts()))

router.post('/products', (req, res, next) => {
  const parsed = productSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Please review the product fields.', errors: parsed.error.flatten().fieldErrors })
  try {
    const data = parsed.data
    const slug = slugify(data.slug || data.name_en)
    const createdAt = timestamp()
    const result = db.prepare(`INSERT INTO products
      (category_id, slug, name_ar, name_en, description_ar, description_en, specifications_json, uses_ar, uses_en, image_url, image_key, featured, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(data.category_id || null, slug, data.name_ar, data.name_en, data.description_ar, data.description_en,
        JSON.stringify(data.specifications), data.uses_ar, data.uses_en, data.image_url, data.image_key,
        data.featured ? 1 : 0, data.active ? 1 : 0, createdAt, createdAt)
    res.status(201).json({ message: 'Product created.', product: productFromRow(db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid)) })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ message: 'A product with this URL slug already exists. Change the slug and try again.' })
    next(error)
  }
})

router.put('/products/:id', (req, res, next) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: 'Invalid product id.' })
  const parsed = productSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Please review the product fields.', errors: parsed.error.flatten().fieldErrors })
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(id)
  if (!current) return res.status(404).json({ message: 'Product not found.' })
  const data = parsed.data
  const slug = slugify(data.slug || data.name_en)
  try {
    db.prepare(`UPDATE products SET category_id = ?, slug = ?, name_ar = ?, name_en = ?, description_ar = ?, description_en = ?,
      specifications_json = ?, uses_ar = ?, uses_en = ?, image_url = ?, image_key = ?, featured = ?, active = ?, updated_at = ? WHERE id = ?`)
      .run(data.category_id || null, slug, data.name_ar, data.name_en, data.description_ar, data.description_en,
        JSON.stringify(data.specifications), data.uses_ar, data.uses_en, data.image_url, data.image_key,
        data.featured ? 1 : 0, data.active ? 1 : 0, timestamp(), id)
    if (current.image_key && current.image_key !== data.image_key) removeImage(current.image_key).catch((err) => console.error('Old product image cleanup failed:', err.message))
    res.json({ message: 'Product updated.', product: productFromRow(db.prepare('SELECT * FROM products WHERE id = ?').get(id)) })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ message: 'A product with this URL slug already exists.' })
    next(error)
  }
})

router.delete('/products/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const row = db.prepare('SELECT image_key FROM products WHERE id = ?').get(id)
    if (!row) return res.status(404).json({ message: 'Product not found.' })
    db.prepare('DELETE FROM products WHERE id = ?').run(id)
    if (row.image_key) await removeImage(row.image_key)
    res.json({ message: 'Product deleted.' })
  } catch (error) { next(error) }
})

router.get('/categories', (req, res) => res.json(readCategories()))

router.post('/categories', (req, res, next) => {
  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Please review the category fields.', errors: parsed.error.flatten().fieldErrors })
  const data = parsed.data
  const createdAt = timestamp()
  try {
    const result = db.prepare(`INSERT INTO categories (slug, name_ar, name_en, description_ar, description_en, image_url, image_key, icon, sort_order, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(slugify(data.slug || data.name_en), data.name_ar, data.name_en, data.description_ar, data.description_en,
        data.image_url, data.image_key, data.icon, data.sort_order, data.active ? 1 : 0, createdAt, createdAt)
    res.status(201).json({ message: 'Category created.', category: db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid) })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ message: 'A category with this slug already exists.' })
    next(error)
  }
})

router.put('/categories/:id', (req, res, next) => {
  const id = Number(req.params.id)
  const current = db.prepare('SELECT * FROM categories WHERE id = ?').get(id)
  if (!current) return res.status(404).json({ message: 'Category not found.' })
  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Please review the category fields.', errors: parsed.error.flatten().fieldErrors })
  const data = parsed.data
  try {
    db.prepare(`UPDATE categories SET slug = ?, name_ar = ?, name_en = ?, description_ar = ?, description_en = ?, image_url = ?, image_key = ?, icon = ?, sort_order = ?, active = ?, updated_at = ? WHERE id = ?`)
      .run(slugify(data.slug || data.name_en), data.name_ar, data.name_en, data.description_ar, data.description_en,
        data.image_url, data.image_key, data.icon, data.sort_order, data.active ? 1 : 0, timestamp(), id)
    if (current.image_key && current.image_key !== data.image_key) removeImage(current.image_key).catch((err) => console.error('Old category image cleanup failed:', err.message))
    res.json({ message: 'Category updated.', category: db.prepare('SELECT * FROM categories WHERE id = ?').get(id) })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ message: 'A category with this slug already exists.' })
    next(error)
  }
})

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const row = db.prepare('SELECT image_key FROM categories WHERE id = ?').get(id)
    if (!row) return res.status(404).json({ message: 'Category not found.' })
    db.prepare('DELETE FROM categories WHERE id = ?').run(id)
    if (row.image_key) await removeImage(row.image_key)
    res.json({ message: 'Category deleted. Products in this category are now uncategorized.' })
  } catch (error) { next(error) }
})

router.post('/uploads', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose an image file to upload.' })
    const detected = await fileTypeFromBuffer(req.file.buffer)
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
    if (!detected || !allowed.has(detected.mime)) return res.status(400).json({ message: 'The uploaded file is not a supported image.' })
    req.file.mimetype = detected.mime
    req.file.originalname = `upload.${detected.ext}`
    const result = await saveImage(req.file)
    res.status(201).json(result)
  } catch (error) { next(error) }
})

router.get('/quotes', (req, res) => {
  const rows = db.prepare('SELECT * FROM quote_requests ORDER BY created_at DESC').all()
  res.json(rows)
})

router.patch('/quotes/:id', (req, res) => {
  const id = Number(req.params.id)
  const status = z.enum(['new', 'contacted', 'in_progress', 'completed', 'rejected']).safeParse(req.body?.status)
  if (!status.success) return res.status(400).json({ message: 'Invalid quote status.' })
  const result = db.prepare('UPDATE quote_requests SET status = ?, updated_at = ? WHERE id = ?').run(status.data, timestamp(), id)
  if (!result.changes) return res.status(404).json({ message: 'Quote request not found.' })
  res.json({ message: 'Quote status updated.' })
})

router.get('/contacts', (req, res) => res.json(db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all()))
router.patch('/contacts/:id', (req, res) => {
  const id = Number(req.params.id)
  const status = z.enum(['new', 'read', 'replied', 'archived']).safeParse(req.body?.status)
  if (!status.success) return res.status(400).json({ message: 'Invalid message status.' })
  const result = db.prepare('UPDATE contact_messages SET status = ?, updated_at = ? WHERE id = ?').run(status.data, timestamp(), id)
  if (!result.changes) return res.status(404).json({ message: 'Message not found.' })
  res.json({ message: 'Message status updated.' })
})

router.get('/site', (req, res) => res.json(getSettings()))
router.put('/site', (req, res) => {
  const allowedKeys = Object.keys(getSettings())
  const input = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const clean = {}
  for (const key of allowedKeys) {
    if (Object.hasOwn(input, key)) clean[key] = String(input[key] ?? '').slice(0, 2500)
  }
  res.json({ message: 'Website settings saved.', settings: saveSettings(clean) })
})

export default router
