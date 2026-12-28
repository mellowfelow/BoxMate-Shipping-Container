# Box Mate Shipping Containers — project instructions

React/Next.js App Router ecommerce site for SHIPPING CONTAINERS PTY LTD (ABN 41 635 891 735), Vercel deployable via GitHub.

## Architecture
`src/config/site.ts` is the single source of truth for products, categories, posts, FAQ, and branding.
Adding one entry to PRODUCTS or CATEGORIES auto-updates meta, JSON-LD, sitemap, MCP server card, and UCP services.

## Rules
- One <h1> per page. Meta descriptions ~150 chars.
- Prices displayed EXCLUDING GST in AUD with itemized 10% GST calculation at checkout.
- Web3Forms is retired — SMTP (nodemailer) and Resend are used.
- Reply Portal default enabled at `/admin` (passcode gated).
- Never commit secrets or .env variables to git.

## Environment Variables
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- `ADMIN_PASSCODE` (Server-only, never NEXT_PUBLIC_*)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
