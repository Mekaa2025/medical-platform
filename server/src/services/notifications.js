import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter
function getTransporter() {
  if (!env.smtpHost || !env.smtpFrom || !env.notificationEmail) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPassword } : undefined,
    })
  }
  return transporter
}

export async function notifyCompany(subject, textBody) {
  const mailer = getTransporter()
  if (!mailer) return { sent: false, reason: 'smtp-not-configured' }
  try {
    await mailer.sendMail({ from: env.smtpFrom, to: env.notificationEmail, subject, text: textBody })
    return { sent: true }
  } catch (error) {
    console.error('Notification email failed:', error.message)
    return { sent: false, reason: 'smtp-send-failed' }
  }
}

export async function sendCrmEvent(event, payload) {
  if (!env.crmWebhookUrl) return { sent: false, reason: 'webhook-not-configured' }
  try {
    const response = await fetch(env.crmWebhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event, createdAt: new Date().toISOString(), data: payload }),
      signal: AbortSignal.timeout(7000),
    })
    if (!response.ok) throw new Error(`CRM webhook returned ${response.status}`)
    return { sent: true }
  } catch (error) {
    console.error('CRM webhook failed:', error.message)
    return { sent: false, reason: 'webhook-send-failed' }
  }
}
