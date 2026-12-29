# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Properties (`/properties/{propertyId}`)**: Listings are publicly readable for home buyers, while `create`, `update`, and `delete` are strictly limited to the verified Partner Admin (`gemsidi074@gmail.com` with `email_verified == true`) or an active, unrevoked, unexpired temporary Co-Partner (`partner_members/{uid}`). `createdByUid` and `createdAt` are immutable once created.
2. **Site Visits (`/site_visits/{visitId}`)**: Customer PII (`customerName`, `customerPhone`, `customerEmail`) is strictly isolated. Only the original submitter (`submittedByUid == request.auth.uid`), Partner Admin, or an active Co-Partner can read or list records. Only Partner Admin or active Co-Partners can mutate booking `status` (`pending` -> `confirmed` -> `completed` -> `cancelled`).
3. **Partner Invites (`/partner_invites/{inviteId}`)**: Only Partner Admin can `list`, `create`, `update` (revoke), or `delete` invites. Anyone knowing an exact unguessable `inviteId` may `get` that single invite document to validate its status before redeeming, and signed-in verified redeemers may atomically increment `claimedCount` when claiming via a `partner_members` batch write.
4. **Partner Members (`/partner_members/{memberId}`)**: Only Partner Admin can `list` all members or deactivate any member. A signed-in verified user can only `create`/`update` their own `partner_members/{uid}` document if they reference an existing, unrevoked, unexpired `partner_invites/{inviteId}` and set `expiresAt == invite.expiresAt` (preventing self-extension).
5. **Instant Revocation Gate**: `isActiveCoPartner()` verifies both `partner_members/{uid}.active == true && expiresAt > request.time` AND that the referenced `partner_invites/{inviteId}.revoked == false`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Property**: Creating a property with extra ghost field `isSuperAdmin: true` -> rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Property**: Creating a property with `createdByUid: "victim_uid"` -> rejected by `data.createdByUid == request.auth.uid`.
3. **Client Timestamp Forgery**: Creating an invite with `createdAt` backdated or future-dated -> rejected by `incoming().createdAt == request.time`.
4. **Self-Extending Invite Expiry**: Claiming a `partner_members/{uid}` doc with `expiresAt` set to 10 years in the future -> rejected by `incoming().expiresAt == invite.expiresAt`.
5. **Claiming Revoked Invite**: Claiming a `partner_members/{uid}` doc pointing to an invite where `revoked == true` -> rejected by `invite.revoked == false`.
6. **Claiming Expired Invite**: Claiming a `partner_members/{uid}` doc pointing to an invite where `expiresAt <= request.time` -> rejected by `invite.expiresAt > request.time`.
7. **Unverified Email Spoofing**: Calling admin write with `request.auth.token.email == 'gemsidi074@gmail.com'` and `email_verified == false` -> rejected by `request.auth.token.email_verified == true`.
8. **PII Scraping on Site Visits**: Non-partner user calling `list` on `/site_visits` without `submittedByUid == request.auth.uid` -> rejected by `allow list`.
9. **ID Poisoning**: Creating `/properties/bad$id` or >128 char doc ID -> rejected by `isValidId(propertyId)`.
10. **Terminal State Hijack on Site Visit**: Non-partner submitter trying to update `status` to `confirmed` -> rejected by `isPartner()`.
11. **Oversized Description DoS**: Creating property with 10,000-character `description` -> rejected by `data.description.size() <= 2000`.
12. **Blanket Invite Enumeration**: Non-admin user calling `list` on `/partner_invites` -> rejected by `allow list: if isPartnerAdmin()`.
