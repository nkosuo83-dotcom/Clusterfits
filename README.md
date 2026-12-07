# CLUSTER FITS

Premium fashion storefront and admin dashboard built with Next.js, TypeScript and SQLite.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set a private `ADMIN_PASSWORD` (at least 12 characters) and a different random `ADMIN_SESSION_SECRET` (at least 32 characters). Keep `.env.local` private; it is ignored by Git.
3. Install dependencies with `npm install`.
4. Start the app with `npm run dev`, then open `http://localhost:3000`.

The admin dashboard is at `/admin`. Admin sessions expire after 12 hours and repeated failed sign-in attempts are temporarily blocked.

## Store management

Use the dashboard to add products and photos, configure delivery regions and fees, and manage orders. Delivery rates are required before checkout can accept orders. Orders reserve variant stock when submitted; cancelling a pending, confirmed or processing order restores that stock. Shipped and delivered orders must be handled through the returns process.

## Production deployment

Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in the hosting provider's secret environment configuration. Never use development credentials in production. The SQLite database and uploaded files are stored locally under `data/` and `public/uploads/`; production hosting must provide persistent storage and scheduled backups for both, or these should be moved to managed database and object-storage services before scaling across multiple app instances.
