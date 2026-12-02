import jwt from 'jsonwebtoken'
import { db } from '../db/database.js'
import { env } from '../config/env.js'

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ message: 'Authentication required.' })

  try {
    const payload = jwt.verify(token, env.jwtSecret)
    const user = db.prepare('SELECT id, email, token_version FROM admin_users WHERE id = ?').get(payload.sub)
    if (!user) return res.status(401).json({ message: 'Admin account no longer exists.' })
    if (Number(payload.ver || 0) !== Number(user.token_version || 0)) return res.status(401).json({ message: 'Your session was refreshed. Please sign in again.' })
    req.admin = user
    next()
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' })
  }
}
