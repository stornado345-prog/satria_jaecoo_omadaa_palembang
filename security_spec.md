# Security Specification — Satria Tornado Digital Showroom

## 1. Data Invariants
- Only verified admins (`stornado345@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete showroom content (`/vehicles`, `/promos`, `/gallery`, `/siteSettings`).
- Public visitors may read public catalog documents (`vehicles`, `promos`, `gallery`, `siteSettings/main`) without signing in. Zero PII is stored in public collections.
- Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- Every write must pass strict `isValid[Entity](incoming())` key/type/size validation and enforce `updatedBy == request.auth.uid`.
- Timestamps (`createdAt`, `updatedAt`) must equal `request.time`. On updates, `createdAt` and `id` are immutable.
- Every array field (`galleryImages`, `interiorImages`, `colors`, `highlights`) is bounded (`size() <= 12`).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/vehicles/omoda-o4-ev`
2. Non-admin verified user creating `/vehicles/fake-car`
3. Spoofed email claim matching admin email with `email_verified: false`
4. Shadow field injection (`isVerified: true`) during vehicle creation
5. Oversized string ID (`"a".repeat(200)`) attempting ID poisoning on `/vehicles/{id}`
6. Negative price (`priceOtr: -1000000`) in vehicle update
7. Invalid enum (`powertrain: "WARP"`) in vehicle payload
8. Array flooding (`highlights` with 50 items) in vehicle create
9. Modifying immutable `createdAt` on vehicle update
10. Spoofed `updatedBy` UID not matching `request.auth.uid`
11. Self-promotion by writing own UID to `/admins/{uid}` as non-bootstrapped user
12. Unauthorized deletion of `/siteSettings/main` or client-supplied timestamp (`updatedAt: "2020-01-01"`)

## 3. Red Team Audit Summary
- **Identity Spoofing**: Blocked — `isAdmin()` checks `email_verified == true` for bootstrapped email or `/admins/$(request.auth.uid)` existence; `updatedBy` must equal `request.auth.uid`.
- **Shadow Update / Value Poisoning**: Blocked — `isValid[Entity]()` enforces `hasAll` + `hasOnly` on create, strict type/size bounds on both create and update, and `affectedKeys().hasOnly(...)` on update.
- **Resource Poisoning**: Blocked — `isValidId()` and `.size()` caps on every string and array.
- **PII Exposure**: None in public collections; `/admins/{uid}` readable only by the owner or bootstrapped admin.
