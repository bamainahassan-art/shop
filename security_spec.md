# Security Specification & Threat Model — Ahlul Bait Shopping Complex

## 1. Data Invariants
1. Only authenticated, email-verified administrators (`bamainahassan@gmail.com` or UID in `/admins/{uid}`) may create, update, or delete `products`, `categories`, `banners`, `testimonials`, `faqs`, `gallery`, `settings`, or `admins`.
2. Customer `enquiries` contain PII (`fullName`, `phone`, `email`, `message`) and MUST be strictly write-only for public visitors and read/update/delete only for verified admins.
3. Public `enquiries` creation MUST start in `status == "new"` with `createdAt == request.time` and `updatedAt == request.time`.
4. Only published `testimonials` (`isPublished == true`) and published `faqs` (`isPublished == true`) may be listed or read by non-admin visitors.
5. Every document ID must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars.
6. Every string field is bounded by strict `size()` limits matching `firebase-blueprint.json`, and `variations` arrays are bounded to `<= 10` items with first-element type validation.
7. `createdAt` is immutable on update; `updatedAt` must equal `request.time`.
8. Shadow fields (keys outside the schema allowlist) are rejected on both create and update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated product write**: Anonymous POST to `/products/p1` -> DENIED.
2. **Email spoofing admin**: Auth token `{ email: "bamainahassan@gmail.com", email_verified: false }` trying to write `/products/p1` -> DENIED.
3. **Self-assigned admin**: Non-admin authenticated user writing `/admins/{ownUid}` with `{ role: "admin" }` -> DENIED.
4. **Public enquiry read/list (PII scrape)**: Unauthenticated or non-admin `get`/`list` on `/enquiries` -> DENIED.
5. **Enquiry status shortcut**: Public visitor creating `/enquiries/e1` with `status: "responded"` -> DENIED.
6. **Shadow field injection on enquiry**: Public visitor creating `/enquiries/e1` with extra field `isAdmin: true` -> DENIED.
7. **Resource poisoning via oversized ID**: Creating `/products/` with 200-char ID or invalid chars (`../hack`) -> DENIED.
8. **Resource poisoning via oversized string**: Public enquiry with 5000-char `message` -> DENIED.
9. **Spoofed timestamp**: Creating `/enquiries/e1` with client-chosen `createdAt` != `request.time` -> DENIED.
10. **Unpublished testimonial read**: Non-admin querying `/testimonials` where `isPublished == false` -> DENIED.
11. **Product price negative / wrong type**: Admin writing `priceNaira: -100` or string `"1000"` -> DENIED.
12. **Mutating immutable `createdAt`**: Admin updating `/products/p1` with a changed `createdAt` timestamp -> DENIED.

## 3. Red Team Audit Notes
- All `allow update` blocks begin with `isValid[Entity](incoming())` and check `incoming().createdAt == existing().createdAt`.
- `allow list` on `testimonials` and `faqs` checks `resource.data.isPublished == true || isAdmin()` (never delegates filtering to client).
- `allow list` on `enquiries` and `admins` is strictly `isAdmin()`.
- `allow get`/`create`/`update`/`delete` on single documents enforces `isValidId(...)`.
- Image URLs are restricted to `maxLength: 1000` (no base64 blobs stored inside Firestore documents).
