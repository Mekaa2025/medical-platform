import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(root, '.env')
const examplePath = path.join(root, '.env.example')

if (!fs.existsSync(envPath)) {
  fs.copyFileSync(examplePath, envPath)
  console.log('Created .env from .env.example. Edit it before production use.')
} else {
  console.log('.env already exists; leaving it unchanged.')
}

for (const dir of ['server/data', 'server/storage/uploads']) {
  fs.mkdirSync(path.join(root, dir), { recursive: true })
}
console.log('Local folders are ready.')
