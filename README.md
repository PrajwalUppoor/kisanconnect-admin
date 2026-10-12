# KisanConnect Admin

Warehouse console for orders, inventory, and delivery partners.

## Render

Web service, Node 20.

- Build: `npm ci && npm run build`
- Start: `npx next start --hostname 0.0.0.0 --port $PORT`

Environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD`
