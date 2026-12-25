# FAS Mini Store — Unified Commerce Foundation

## Product decision
One commerce system with three clients:
- Public storefront: responsive web shop and product-code landing pages.
- Android admin: native installable app for owner-only operations.
- MCP: authenticated AI tool interface for approved catalogue, order and reporting actions.

All clients use the same Appwrite project. The existing Supabase starter must be migrated before production; Supabase is not part of the target architecture.

## Appwrite resources created
- Organization: `fas-mini-store` (Free / tier-0)
- Project: `fas-mini-store` (Singapore / sgp)
- TablesDB database: `fas-store-db`
- Tables: `products`, `orders`, `store_settings`
- Storage bucket: `product-media`

## Data model
### products
Unique `product_code` is the canonical product identity and URL segment. Product fields include name, description, category, current/compare price, image file IDs, sizes, colors, stock, publication status, payment methods, and per-product delivery rates.

### orders
Stores unique order number, product code/name snapshot, customer name/phone/address, quantity, selected size/color, subtotal, delivery charge, total, payment method, payment status, transaction ID, order status, and creation time.

### store_settings
Stores editable store-wide settings, payment instructions, payment QR file IDs, delivery defaults, brand identity, and configuration.

## Landing-page URL rule
Use the Product Code as the unique path, e.g. `/FMS-33438`. Reject duplicate codes. The storefront resolves the code against published products and renders the same landing-page template for every product.

## Payment rules
Per product, allow any enabled subset of:
1. Delivery-charge advance; balance due on delivery.
2. Cash on Delivery.
3. Full advance payment.

A transaction ID is a claim, not proof of payment. Advance orders remain `pending_verification` until the owner verifies the payment or a trusted provider integration confirms it.

## Security boundary
- Never ship an Appwrite server API key in browser or Android app code.
- Public storefront can read only published product data through a public read API.
- Admin actions require Appwrite authentication and owner/admin authorization.
- MCP uses separate authentication and allow-listed tools. High-impact actions such as marking an order paid require explicit confirmation.
- Public order creation must validate product code, price, stock and delivery charges server-side; never trust client totals.

## Planned delivery order
1. Replace Supabase data access with Appwrite.
2. Implement secure server API and MCP tools.
3. Build responsive storefront, catalogue, cart, checkout and product-code landing pages.
4. Build Android admin app with login, dashboard, products, orders, payment verification, settings and reports.
5. Add automated Android APK build and test, then deploy the public site.
