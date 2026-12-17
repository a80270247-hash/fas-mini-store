# FAS Mini Store

Responsive Bengali-first storefront and admin panel starter for FAS Mini Store.

## Stack
- React + Vite
- Supabase Auth + PostgreSQL + Row Level Security
- Vercel hosting (GitHub is source control; it is not the secure backend)

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set your Supabase project URL and anon key.
4. Run `npm run dev`.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Create an admin user in Authentication.
4. Insert that user's UUID into `public.profiles` with role `admin` using the SQL comment at the bottom of the schema.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the local environment and Vercel project environment variables.

## Deployment
Import this repository into Vercel and deploy the Vite project. Add the two Vite environment variables in Vercel before deployment. The Vercel URL can be used before purchasing a custom domain.

## Payment notes
- Cash on Delivery is captured as an order payment method.
- bKash is currently a manual transaction-ID capture workflow. Add the merchant number and verify transaction IDs from the merchant account before confirming an order.
- Automated bKash checkout requires approved merchant API credentials and a server-side integration. Do not put merchant secrets in browser code.

## Security and current scope
- Admin screens require Supabase sign-in; product/order management is protected by database RLS and the admin role.
- Public order submission is enabled for guest checkout. Add rate limiting, server-side order validation, stock reservation/decrement, order confirmation notifications, and a secure customer order lookup before production launch.
- Product images currently accept image URLs. A Supabase Storage upload flow can be added after bucket policies are configured.
- Demo products appear until Supabase is configured and the products table has active records.
