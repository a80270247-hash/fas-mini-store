# FAS Mini Store

FAS Mini Store is deployed on the requested three-platform stack only:

- **GitHub** — source repository and Android APK build workflow.
- **Appwrite** — Authentication, TablesDB, Storage and the authenticated data/MCP function.
- **Cloudflare Workers** — public storefront, product landing pages, admin web UI and MCP proxy.

## Live endpoints

- Storefront: https://fas-mini-store.fasministore.workers.dev/
- Owner admin: https://fas-mini-store.fasministore.workers.dev/admin
- MCP endpoint: https://fas-mini-store.fasministore.workers.dev/mcp
- Appwrite function: `fas-store-bridge`
- Appwrite database: `fas-store-db`

## Owner access

The only owner identity accepted by the server is `farukmia2709@gmail.com`. The Appwrite account has been created without a preset password. The admin page uses Appwrite email OTP sign-in so the owner sets no shared password. Public sign-up is not provided.

## Appwrite function

Source: `appwrite-functions/fas-store-bridge/src/index.js`

The function checks the owner session before exposing administrative actions. MCP clients use individually issued bearer tokens with explicit read/write scopes. The function exposes product, order and store-settings tools. Keep issued MCP bearer tokens private; they are shown only once.

## Data model

The Appwrite TablesDB database `fas-store-db` contains product, order, settings, payment-review, landing-page and MCP-client tables. Published product rows are readable by storefront visitors; admin operations require the owner session.

Advance-payment claims are manual review only. A transaction ID is not treated as proof of payment.

## Android admin APK

The Android WebView wrapper lives in `android/`. GitHub Actions builds a debug APK on pushes affecting the Android project or workflow.

Open the repository's **Actions** tab and download the artifact named `FAS-Mini-Store-Admin-APK` after a successful run. The app opens the Cloudflare owner-admin page.

## Build locally

Requirements: JDK 17, Android SDK Platform 35, Build Tools 35.0.0 and Gradle 8.9.

```sh
cd android
gradle --no-daemon assembleDebug
```

APK output:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Important limitations

- bKash/advance payments are not automatically verified; the owner must review the transaction details.
- The Android APK is a WebView admin client, not a native offline storefront.
- Product image upload and full product editing still need to be completed in the admin interface.
