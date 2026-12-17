# K-TECH POS Landing

Landing page and self-service activation flow (offer, phone SMS verification, company details, invoice, Payme payment, admin account) for K-TECH POS.

Stack: Vite, React 18, TypeScript, Tailwind + shadcn/ui, MUI, react-router.

## Development

```sh
cp .env.example .env   # fill in VITE_SIGNATURE_SECRET
npm ci
npm run dev            # http://localhost:3001
npm run lint
npm test
npm run build
```

## Configuration

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL (default `https://api.pos.k-tech.uz/api/v1`) |
| `VITE_SIGNATURE_SECRET` | Request signing key. **Required** for production builds (build fails without it). |

> `VITE_*` values are embedded in the public JavaScript bundle. The signature is an anti-abuse measure, not authentication. Real enforcement (SMS rate limiting, verified-phone binding, payment check before user registration, `pricingId`/`planId` validation) must live on the backend.

Never commit `.env`. In CI set `VITE_SIGNATURE_SECRET` as a masked CI/CD variable (passed to `docker build` as a build arg).

## Activation flow

`/activate?planId=<id>&pricingId=<id>`

1. Offer, 2. Phone + SMS (account lookup happens only *after* the code is verified), 3. Company details, 4. Invoice, 5. Payment (skipped for free plans / free trials / zero invoices), 6. Admin user registration.

After returning from Payme the invoice is re-fetched and registration is unlocked only when the server reports it as paid. Progress is stored per plan in `localStorage` (`activate_session`, 24h TTL) and cleared on success.

## Deployment

Docker (node build, nginx runtime with security headers and SPA fallback) → Harbor → ArgoCD (`.gitlab-ci.yml`, `devops/helm`).
