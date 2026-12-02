import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { env, ROOT_DIR } from '../config/env.js'

const uploadDir = path.join(ROOT_DIR, 'server', 'storage', 'uploads')
const r2Ready = Boolean(env.r2AccountId && env.r2AccessKeyId && env.r2SecretAccessKey && env.r2BucketName)
let s3 = null

if (r2Ready) {
  s3 = new S3Client({
    region: 'auto',
    endpoint: env.r2Endpoint || `https://${env.r2AccountId}.r2.cloudflarestorage.com`,
    forcePathStyle: false,
    credentials: {
      accessKeyId: env.r2AccessKeyId,
      secretAccessKey: env.r2SecretAccessKey,
    },
  })
}

export function storageStatus() {
  return { driver: r2Ready ? 'cloudflare-r2' : 'local', configured: r2Ready }
}

export async function saveImage(file) {
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg'
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'].includes(ext) ? ext : '.jpg'
  const id = randomUUID()

  if (r2Ready) {
    const key = `uploads/${id}${safeExt}`
    await s3.send(new PutObjectCommand({
      Bucket: env.r2BucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      CacheControl: 'public, max-age=31536000, immutable',
    }))
    const url = env.r2PublicUrl
      ? `${env.r2PublicUrl}/${key}`
      : `/api/media?key=${encodeURIComponent(key)}`
    return { key, url, driver: 'cloudflare-r2' }
  }

  await fs.mkdir(uploadDir, { recursive: true })
  const filename = `${id}${safeExt}`
  await fs.writeFile(path.join(uploadDir, filename), file.buffer)
  return { key: `local:${filename}`, url: `/api/media?key=${encodeURIComponent(`local:${filename}`)}`, driver: 'local' }
}

export async function readImage(key) {
  if (typeof key !== 'string' || !key) return null
  if (key.startsWith('local:')) {
    const filename = path.basename(key.slice(6))
    if (filename !== key.slice(6)) return null
    const filePath = path.join(uploadDir, filename)
    try {
      const stat = await fs.stat(filePath)
      if (!stat.isFile()) return null
      const stream = (await import('node:fs')).createReadStream(filePath)
      return { stream, size: stat.size, contentType: contentTypeFromExt(path.extname(filename)) }
    } catch {
      return null
    }
  }

  if (!r2Ready || !key.startsWith('uploads/') || key.includes('..') || key.startsWith('/')) return null
  try {
    const result = await s3.send(new GetObjectCommand({ Bucket: env.r2BucketName, Key: key }))
    return { stream: result.Body, size: result.ContentLength, contentType: result.ContentType || 'application/octet-stream' }
  } catch (error) {
    if (error.name !== 'NoSuchKey' && error.$metadata?.httpStatusCode !== 404) console.error('R2 read failed:', error.message)
    return null
  }
}

export async function removeImage(key) {
  if (!key) return
  if (key.startsWith('local:')) {
    const filename = path.basename(key.slice(6))
    if (filename !== key.slice(6)) return
    await fs.rm(path.join(uploadDir, filename), { force: true })
    return
  }
  if (r2Ready && key.startsWith('uploads/') && !key.includes('..') && !key.startsWith('/')) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.r2BucketName, Key: key }))
  }
}

function contentTypeFromExt(ext) {
  return ({ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif' })[ext] || 'application/octet-stream'
}

export async function streamToBuffer(stream) {
  const chunks = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

export function publicMediaUrl(key) {
  if (key?.startsWith('local:')) return `/api/media?key=${encodeURIComponent(key)}`
  if (env.r2PublicUrl && key) return `${env.r2PublicUrl}/${key}`
  return key ? `/api/media?key=${encodeURIComponent(key)}` : ''
}
