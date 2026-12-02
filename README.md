# Medical Supplies Company Website

A bilingual Arabic/English B2B medical supplies website and content-management dashboard, built with React + Vite, Tailwind CSS v4, shadcn/ui-style components, Express.js, SQLite and Cloudflare R2-compatible storage.

The project is intended for local development first. It includes a working local image-storage fallback, so the project can run before Cloudflare R2 credentials are added. Once R2 values are configured, new image uploads are stored in the R2 bucket.

## 1. Requirements

- Node.js 20.19+ (Node 22 LTS recommended)
- npm 10+
- Internet access for the first dependency installation

## 2. Run locally

Open a terminal in the project root (`medsupply-platform`) and run:

```bash
npm install
npm run setup
```

`npm run setup` creates `.env` from `.env.example` only when `.env` does not already exist. Open `.env` and update the administrator password and JWT secret before using the dashboard.

Then start both the API and the Vite frontend:

```bash
npm run dev
```

Open:

- Website: http://localhost:5173
- Admin dashboard: http://localhost:5173/admin/login
- API health check: http://localhost:4000/api/health

### First admin login

The initial credentials come from `.env`:

```env
ADMIN_EMAIL=admin@medsupply.local
ADMIN_PASSWORD=ChangeThis-Admin-Password-123!
```

Change the password in `.env` **before the first server start**, or sign in and update it from **Admin → Security**. The initial admin account is created only when the SQLite database is first initialized. Changing `ADMIN_PASSWORD` after that will not overwrite the already-created database account.

## 3. Configure Cloudflare R2

The app uses Cloudflare R2's S3-compatible API through the AWS SDK for JavaScript v3. It requires an R2 bucket and an R2 S3 API token with **Object Read & Write** access.

1. In the Cloudflare dashboard, open **R2 Object Storage** and create a bucket.
2. Create an R2 API token. Give it Object Read & Write permissions and scope it to this bucket where possible.
3. Save the Access Key ID and Secret Access Key when Cloudflare displays them. The secret is not shown again.
4. Copy the Cloudflare account ID and bucket name.
5. Add the values to the root `.env` file:

```env
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=your_bucket_name
```

Optional public image delivery:

```env
R2_PUBLIC_URL=https://media.your-domain.com
```

Set `R2_PUBLIC_URL` only after you have configured a public R2 custom domain (or another public base URL) for the bucket. The app appends the uploaded object key to this base URL. When `R2_PUBLIC_URL` is blank, images are served through the Express API instead; this works for a private bucket and avoids exposing the R2 credentials to the browser.

For a jurisdiction-specific R2 bucket, use the endpoint provided by Cloudflare:

```env
R2_ENDPOINT=https://<ACCOUNT_ID>.eu.r2.cloudflarestorage.com
```

Restart the API after changing `.env`. The Admin dashboard's Overview page displays whether the active storage driver is `cloudflare-r2` or `local`.

**Important:** R2 credentials are used only by the server. Never put the Access Key ID or Secret Access Key in a `VITE_` variable or frontend source file.

## 4. Images and content management

Sign in at `/admin/login`. The dashboard supports:

- Create, edit, publish, unpublish and delete products.
- Bilingual product names, descriptions and uses.
- Product category assignment and technical specifications.
- Product image uploads to R2 or local fallback storage.
- Create, edit and delete categories, including category images.
- Edit company identity, bilingual website copy, hero/about/logo images, contact details, social links and map embed URL.
- View quote requests and update their workflow status.
- View contact messages and update their workflow status.
- Change the administrator password.

The initial database is seeded with eight editable category records and a small set of **illustrative sample products** so the catalogue layout can be previewed. Replace, verify or delete these sample product records before publishing the site. No customer list, certifications, supplier relationships, awards or performance claims are pre-populated.

All product pricing is intentionally omitted. The website is configured for B2B quote requests and direct sales contact; it has no shopping cart or payment flow.

## 5. Optional email and CRM integration

Quote requests and contact messages are always written to SQLite first. SMTP notifications and a CRM webhook are optional add-ons.

SMTP example:

```env
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASSWORD=your_smtp_password
SMTP_FROM=Website Enquiries <no-reply@your-domain.com>
NOTIFICATION_EMAIL=sales@your-domain.com
```

CRM webhook:

```env
CRM_WEBHOOK_URL=https://your-crm.example.com/integrations/medical-supplies
```

The webhook receives JSON events named `quote.created` and `contact.created`. Secure the webhook endpoint on your CRM side and use HTTPS. Delivery is best-effort; the original request remains saved in SQLite if SMTP or webhook delivery is unavailable.

## 6. Production build and run

Build the frontend:

```bash
npm run build
```

Set production values in `.env`:

```env
NODE_ENV=production
PORT=4000
CLIENT_ORIGIN=https://your-domain.com
JWT_SECRET=use-a-unique-random-secret-at-least-32-characters-long
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=use-a-unique-password-at-least-12-characters
```

Then run:

```bash
npm start
```

The Express server serves the built frontend from `client/dist` and the API from `/api`. Put the server behind HTTPS (for example, a reverse proxy or managed hosting ingress). Use persistent disk storage for `server/data/medsupply.db`; do not deploy SQLite on an ephemeral filesystem. Back up the SQLite database and your R2 bucket regularly.

In production, Express generates `/robots.txt` and `/sitemap.xml` dynamically from the active catalogue and current host, including individual published product URLs. The copies in `client/public/` are static development placeholders; replace `YOUR-DOMAIN.com` there before deploying a static-only frontend.

## 7. Project structure

```text
client/                   React + Vite frontend
  src/components/         Shared layout, cards, reusable UI components
  src/context/            Arabic/English, RTL/LTR, theme and site settings
  src/pages/               Public pages and admin dashboard
  public/                  robots.txt and sitemap.xml
server/                   Express API
  src/db/                  SQLite schema, initialization and starter content
  src/routes/              Public and administrator API routes
  src/services/             Cloudflare R2/local storage, SMTP and CRM webhook
  src/middleware/           Authentication and error handling
  data/                     SQLite database created on first run
  storage/uploads/          Local image fallback when R2 is not configured
.env.example               Environment variable template
```

## 8. Operational notes

- The SQLite database is created automatically at the path in `DATABASE_PATH` (default: `server/data/medsupply.db`).
- The admin API is protected by a signed JWT. The token is stored in browser local storage; use HTTPS in production and keep the admin account credentials private.
- Public quote/contact forms include basic schema validation, a honeypot field and rate limiting.
- Image uploads are limited to 5 MB and verified as supported image formats before storage.
- For multi-instance/high-traffic production, consider moving from SQLite to a managed database and moving form rate-limiting to a shared store.
- Product specifications are generic content fields. Confirm the actual model, manufacturer, regulatory details and intended use with your supplier before publishing medical product claims.

## 9. Useful references

- Cloudflare R2 S3 API / AWS SDK v3: https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/
- Cloudflare R2 API tokens: https://developers.cloudflare.com/r2/api/tokens/
- shadcn/ui Vite setup: https://ui.shadcn.com/docs/installation/vite
- Tailwind CSS: https://tailwindcss.com/docs/installation/using-vite
