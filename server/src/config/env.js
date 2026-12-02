import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
dotenv.config({ path: path.join(ROOT_DIR, '.env') })

const requiredSecret = process.env.JWT_SECRET || 'local-development-secret-change-before-deploy-2026'
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || requiredSecret.length < 32 || (requiredSecret.includes('change-before-deploy') || requiredSecret.startsWith('replace-this')))) {
  throw new Error('Set a unique JWT_SECRET of at least 32 characters before running in production.')
}
if (process.env.NODE_ENV === 'production' && (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12 || process.env.ADMIN_PASSWORD.startsWith('ChangeThis'))) {
  throw new Error('Set a unique ADMIN_PASSWORD of at least 12 characters before running in production.')
}

export const env = {
  rootDir: ROOT_DIR,
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret: requiredSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@medsupply.local').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeThis-Admin-Password-123!',
  databasePath: process.env.DATABASE_PATH || './server/data/medsupply.db',
  r2AccountId: process.env.R2_ACCOUNT_ID || '',
  r2AccessKeyId: process.env.R2_ACCESS_KEY_ID || '',
  r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  r2BucketName: process.env.R2_BUCKET_NAME || '',
  r2PublicUrl: (process.env.R2_PUBLIC_URL || '').replace(/\/$/, ''),
  r2Endpoint: process.env.R2_ENDPOINT || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPassword: process.env.SMTP_PASSWORD || '',
  smtpFrom: process.env.SMTP_FROM || '',
  notificationEmail: process.env.NOTIFICATION_EMAIL || '',
  crmWebhookUrl: process.env.CRM_WEBHOOK_URL || '',
}

export function resolveFromRoot(inputPath) {
  return path.isAbsolute(inputPath) ? inputPath : path.resolve(ROOT_DIR, inputPath)
}
