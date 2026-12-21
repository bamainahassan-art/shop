# Deployment & Maintenance Guide — Ahlul Bait Shopping Complex

> **Note on Domain Status:** The preferred domain `www.ahlulbaitshoppingcomplex.com` has **not** been claimed as purchased or connected by this project. Complete the DNS steps below after verifying domain ownership with your registrar.

## 1. Prerequisites & Accounts
- Verified Google account for the primary administrator (`bamainahassan@gmail.com`)
- Firebase project (Firestore Enterprise Database + Google Authentication enabled)
- Google Maps Platform API key (`VITE_GOOGLE_MAPS_API_KEY`) restricted by HTTP referrer and enabled APIs (Maps JavaScript API, Places API (New))
- Hosting platform (e.g., Google Cloud Run, Firebase Hosting, or Vercel)

## 2. Database & Security Rules Setup
1. Deploy the included `firestore.rules` file via Firebase CLI (`firebase deploy --only firestore:rules`) or your AI Studio Firebase configuration.
2. Collections used:
   - `products`, `categories`, `banners`, `faqs`, `testimonials`, `gallery`, `settings` (document `business`), `enquiries`, `admins`.
3. `enquiries` are write-only for public visitors and readable/manageable exclusively by verified administrators.
4. Before going live publicly, review `firestore.rules` and adjust any limits or additional admin UIDs inside the `admins` collection as needed.

## 3. Administrator Login Setup
1. Open `/#admin` or click the discreet **Staff Portal** link in the website footer.
2. Sign in with Google using the verified primary admin email (`bamainahassan@gmail.com`).
3. Click **Save Starter Content to DB** once inside the Admin Dashboard to persist editable categories, banner, FAQs, placeholder gallery entries, and business settings to Firestore.
4. Begin adding official products, Naira (`₦`) prices, real store photographs, operating hours, and permission-approved customer reviews.

## 4. Environment Variables & Hosting Configuration
- Build command: `npm run build`
- Output directory: `dist`
- Required environment variables at build time:
  - `VITE_GOOGLE_MAPS_API_KEY` — restricted to your production domains (`https://www.ahlulbaitshoppingcomplex.com/*`).
- SPA routing fallback: Serve `index.html` for all unmatched routes (hash routing `/#products`, `/#contact`, etc. works natively on static hosts too).

## 5. Connecting `www.ahlulbaitshoppingcomplex.com` & SSL
1. Purchase/verify ownership of `ahlulbaitshoppingcomplex.com` with your domain registrar.
2. In your hosting dashboard (e.g., Vercel / Cloud Run / Firebase Hosting), add custom domains `ahlulbaitshoppingcomplex.com` and `www.ahlulbaitshoppingcomplex.com`.
3. Copy the DNS records shown by your host (`A` record for apex `@` and `CNAME` record for `www`) into your registrar's DNS panel.
4. Once DNS propagates, your host will automatically issue and renew a managed **HTTPS / SSL** certificate.
5. Add `www.ahlulbaitshoppingcomplex.com` to:
   - Firebase Authentication → Settings → Authorized domains
   - Google Cloud Console → API Key Restrictions → HTTP referrers

## 6. Ongoing Maintenance Checklist
- Regularly review **Enquiries** inside `/#admin` and update their status (`New → Reviewed → Responded → Archived`).
- Keep product prices (`₦`) and availability indicators current.
- Replace placeholder gallery photos and testimonials with official store photographs and customer-approved reviews.
- Update `Operating Hours` inside **Business Settings** once finalised.
- Confirm Firebase Storage security rules if using direct file uploads from the Admin Dashboard.
