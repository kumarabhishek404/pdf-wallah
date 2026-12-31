# PDF Wallah | Prayagraj

Exam-wise PDF notes, test series, and physical books for pdfwallah.com.

This monorepo has:

- `apps/web` — Next.js + TypeScript + Material UI storefront
- `apps/api` — NestJS + TypeScript API
- `packages/shared` — brand, social links, version-tab order

Original design/plan files stay in the project root and `docs/reference/`.

## Local run

```bash
pnpm install
pnpm db:up
pnpm --filter @pdf-wallah/shared build
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Store: http://localhost:3000
- API: http://localhost:4000
- Health: http://localhost:4000/health

If those ports are already taken on your machine, set `API_PORT`, `WEB_PUBLIC_URL`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_SITE_URL` to free ports.

Local student OTP is shown on the login screen when `OTP_DEV_ECHO=true`.

Admin login:

- Email: `ADMIN_EMAIL` from `.env`
- Password: `ADMIN_PASSWORD`
- PIN: `ADMIN_PIN`

Razorpay keys blank = local mock payment. GCS keys blank = PDFs stored in `apps/api/uploads`.

Sample prices are seeded only when `SEED_SAMPLE_PRICES=true`. Owner should set real prices in admin before going live.

## Product rules

- Header: small side logo + **PDF Wallah | Prayagraj**
- Exam tabs, then 4 version tabs in this order: Hindi PDF, English PDF, Physical Hindi, Physical English
- Subject tabs, then Notes + Test Series cards
- PDF banner: PDF hai, ghar par book nahi aayegi
- Physical banner: chhapi hui book hai, PDF nahi milegi
- Demo Dekho + Buy Karo, price beside Buy
- No Coming Soon / Jald Aa Raha Hai copy
- Help chat uses live catalog data and never promises free PDFs

## Security and traffic

About 5 lakh users/day is roughly 6 requests/second average, with exam-result spikes. This build uses:

- Redis catalog cache
- PostgreSQL indexes
- Helmet, CORS, validation, rate limits
- httpOnly JWT cookies
- Razorpay HMAC verification
- Entitlement-gated PDF streaming with download limit and expiry
- Private full PDFs; public demo/cover only

Production: put the site behind HTTPS, set strong JWT secrets, owner Razorpay KYC, and a GCS bucket. Keep domain, payment, and Play Store accounts in the owner’s name.

Android app is out of this first website build.
