import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import publicRoutes from './routes/public.js'
import adminRoutes from './routes/admin.js'
import { initializeDatabase } from './db/database.js'
import { env, ROOT_DIR } from './config/env.js'
import { notFound, errorHandler } from './middleware/errors.js'
import { storageStatus } from './services/storage.js'
import { db } from './db/database.js'

initializeDatabase()
const app = express()
const clientDist = path.join(ROOT_DIR, 'client', 'dist')

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: env.nodeEnv === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'"],
      frameSrc: ["'self'", 'https://www.google.com', 'https://maps.google.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  } : false,
}))
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === env.clientOrigin || env.nodeEnv !== 'production') return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS.'))
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
}))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false, limit: '1mb' }))

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many submissions. Please try again later.' },
})

app.use('/api/quotes', publicFormLimiter)
app.use('/api/contact', publicFormLimiter)
app.use('/api', publicRoutes)
app.use('/api/admin', adminRoutes)

function xmlEscape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&apos;')
}

app.get('/robots.txt', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`)
})

app.get('/sitemap.xml', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`
  const staticPaths = ['/', '/about', '/products', '/industries', '/quote', '/contact']
  const productRows = db.prepare('SELECT slug, updated_at FROM products WHERE active = 1').all()
  const entries = [
    ...staticPaths.map((route) => `<url><loc>${xmlEscape(`${origin}${route}`)}</loc></url>`),
    ...productRows.map((row) => `<url><loc>${xmlEscape(`${origin}/products/${row.slug}`)}</loc><lastmod>${xmlEscape(row.updated_at.slice(0, 10))}</lastmod></url>`),
  ]
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`)
})

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: env.nodeEnv === 'production' ? '1d' : 0, index: false }))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.use(notFound)
app.use(errorHandler)

app.listen(env.port, () => {
  const storage = storageStatus()
  console.log(`\nMedical Supplies API running at http://localhost:${env.port}`)
  console.log(`Storage driver: ${storage.driver}${storage.configured ? ' (configured)' : ' (local development fallback)'}`)
  console.log(`Environment: ${env.nodeEnv}\n`)
})
