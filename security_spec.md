# CinePulse Security Specification

## 1. Data Invariants
1. Only verified administrators (bootstrapped admin email with `email_verified == true` or UID present in `/admins/{uid}`) may create, edit, extend, or delete `/videos/{videoId}`, update `/settings/monetization`, manage `/admins/{adminId}`, or read `/analytics/summary`.
2. Public visitors may only read published videos (`status == 'published'`) and the single `/settings/monetization` document, and may only perform strict `+1` counter increments on `videos/{videoId}.views` and `analytics/summary.totalAdUnlockClicks` / `totalBannerImpressions`.
3. Every document write is schema-validated via standalone `isValid[Entity]()` helpers enforcing strict key allowlists (`hasAll` + `hasOnly`), string `.size()` bounds, regex patterns, and server-enforced timestamps (`request.time`).
4. Immutable fields (`createdAt`, `createdBy`) cannot be altered after creation.
5. Admin PII in `/admins/{adminId}` is isolated strictly to the owner UID (`request.auth.uid == adminId`) or verified admins.
6. Document IDs are hardened against ID poisoning (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Video Create**: Admin or user submits a valid video payload plus an undeclared ghost key (`"isOfficial": true`). Must return `PERMISSION_DENIED`.
2. **Identity Spoofing on Video Create**: Admin sets `createdBy` to another user's UID (`"victim-uid-999"`). Must return `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Request authenticates with `email: "rjjihadtj@gmail.com"` and `email_verified: false`. Must return `PERMISSION_DENIED`.
4. **Public View Counter Abuse (Jump +500)**: Public visitor updates `views` from `10` to `510` instead of `11`. Must return `PERMISSION_DENIED`.
5. **Public Video Tampering via Update**: Public visitor updates `views` (+1) AND attempts to overwrite `videoUrl` with an attacker URL. Must return `PERMISSION_DENIED`.
6. **Value Poisoning on Whitelisted Key**: Public visitor sends `views: "not-a-number"` or negative `-1`. Must return `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Admin submits `createdAt` or `updatedAt` in the past instead of `request.time`. Must return `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: Admin updates a video and attempts to modify `createdAt` or `createdBy`. Must return `PERMISSION_DENIED`.
9. **XSS / Unsafe URL Scheme Injection**: Admin attempts to store `videoUrl: "javascript:alert(1)"` or `thumbnailUrl: "data:text/html,..."`. Must return `PERMISSION_DENIED`.
10. **ID Poisoning / Resource Exhaustion**: Attacker targets `/videos/` with a 200-char ID or special characters (`../admin`). Must return `PERMISSION_DENIED`.
11. **Non-Admin Monetization Hijack**: Non-admin authenticated user attempts to overwrite `/settings/monetization` with attacker ad scripts. Must return `PERMISSION_DENIED`.
12. **PII Blanket Read on Admins**: Regular authenticated user tries to `get` or `list` `/admins/{otherUid}` to harvest admin emails. Must return `PERMISSION_DENIED`.
