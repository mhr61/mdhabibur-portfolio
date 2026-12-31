# Security Specification — Portfolio CMS Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied for reads and writes.
2. **Admin Authorization**: Only a verified Google account matching the bootstrapped admin (`habib.ics.bd@gmail.com`) or listed in `/admins/{uid}` may create, update, or delete portfolio content (`site_settings`, `works`, `services`, `skills`, `education`) or read/modify/delete client inquiries.
3. **Email Verification Guard**: `request.auth.token.email_verified == true` is mandatory for all admin checks.
4. **PII Isolation**: `/inquiries/{inquiryId}` contains visitor names, emails, and messages. Only verified admins may `get`, `list`, `update`, or `delete` inquiries. Public visitors may only `create` a valid inquiry with `status == 'new'` and `createdAt == request.time`.
5. **Path ID Hardening**: All single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
6. **Strict Schema & No Shadow Fields**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`; every `update` validates the full entity helper AND `affectedKeys().hasOnly(...)`.
7. **Temporal Integrity**: `createdAt` and `updatedAt` are validated strictly against `request.time`. `createdAt` is immutable on update.
8. **Array Bounds**: `works.tools` is capped at 15 elements and checks element 0 is a string when non-empty.
9. **Media Asset Hardening**: `/media/{mediaId}` stores compressed images (`image/webp`, `image/jpeg`, `image/png`) capped at `sizeBytes <= 500000` and `dataUrl.size() <= 650000`, validated via strict data-URI regex. Only verified admins may create, rename (`title`, `updatedAt` only), or delete media; `dataUrl`, `mimeType`, `width`, `height`, `sizeBytes`, and `createdAt` are immutable on update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Unauthenticated Work Write**: Anonymous client attempts `POST /works/evil` -> DENIED.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: "habib.ics.bd@gmail.com"` and `email_verified: false` attempts write -> DENIED.
3. **Non-Admin Inquiry List Scrape**: Random verified user attempts `LIST /inquiries` -> DENIED.
4. **Non-Admin Inquiry Get**: Random verified user attempts `GET /inquiries/inq-1` -> DENIED.
5. **Inquiry Shadow Field Injection**: Visitor creates inquiry with extra key `isAdmin: true` -> DENIED.
6. **Inquiry Status Tampering on Create**: Visitor creates inquiry with `status: "replied"` -> DENIED.
7. **Inquiry Timestamp Forgery**: Visitor creates inquiry with fake `createdAt` not equal to `request.time` -> DENIED.
8. **Oversized Message Payload**: Visitor submits 10,000-character message -> DENIED.
9. **ID Poisoning**: Write to `/works/` with 200-char or special-char ID `../../etc` -> DENIED.
10. **Self-Assigned Admin**: Non-admin user writes `/admins/{uid}` with `role: "admin"` -> DENIED.
11. **Value Poisoning on Work Update**: Admin updates `work.order` to a string or `work.tools` to 50 items -> DENIED.
12. **Immutable Field Overwrite**: Update tries to change `inquiry.createdAt` or `inquiry.message` -> DENIED.
