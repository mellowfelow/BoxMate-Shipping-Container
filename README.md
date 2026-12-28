# Box Mate Shipping Containers

Official Vercel-ready Next.js web application for **Box Mate Shipping Containers** (SHIPPING CONTAINERS PTY LTD, ABN 41 635 891 735).

## Features
- **Mobile-First Responsive Layout:** Industrial strength design with responsive overflow guards.
- **Container Catalog:** 10ft, 20ft, 40ft High Cube containers, refrigerated reefers, and custom site office conversions.
- **Quote & Transport Estimator:** Interactive tilt-tray & side-loader delivery quote calculator with 10% Australian GST itemization.
- **Dual Channel Checkout:** Order form and WhatsApp direct link with guaranteed customer confirmation email.
- **Reply Portal Admin Dashboard:** Passcode-gated `/admin` hub with Upstash Redis order & enquiry management, payment detail parser, and customer copy page.
- **Agent-Ready APIs:** Full static & live agent suite (`/llms.txt`, `/auth.md`, `/.well-known/api-catalog`, `/.well-known/mcp/server-card.json`, `/api/mcp`, `/.well-known/ucp`).

## Deployment
1. Import repository into Vercel.
2. Ensure **Framework Preset** is set to **Next.js**.
3. Configure Environment Variables in Vercel settings:
   - `ADMIN_PASSCODE`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
4. Deploy!
