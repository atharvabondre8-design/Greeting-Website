# Security Specification — Universal Celebration Website Builder

## 1. Data Invariants
1. **Owner-Only Drafts**: A `celebrations/{celebrationId}` document can only be read, listed, created, updated, or deleted by the authenticated, email-verified user whose `uid` equals `ownerId`.
2. **Public Published Snapshot Isolation**: `publishedCelebrations/{celebrationId}` allows unauthenticated `get` by exact `celebrationId`, never `list` across users. Draft edits in `celebrations/{celebrationId}` remain private until explicitly published.
3. **Immutable Ownership & Timestamps**: `ownerId`, `id`, and `createdAt`/`publishedAt` are immutable after document creation. `createdAt`, `publishedAt`, and `updatedAt` must equal `request.time`.
4. **Strict Payload Boundaries**: Every document requires exact expected keys (`hasAll` + `hasOnly`), bounded string lengths, regex-validated IDs (`^[a-zA-Z0-9_-]+$`), and bounded array lengths.
5. **PII & Custom Theme Isolation**: User profiles (`/users/{userId}/private/profile`) and saved themes (`/users/{userId}/themes/{themeId}`) are strictly readable and writable only by `userId`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read (`get` or `list`) on `/celebrations/{id}`.
2. Authenticated non-owner read (`get`) on another user's `/celebrations/{id}`.
3. Unauthenticated `list` on `/publishedCelebrations` (collection scraping).
4. Authenticated `list` on `/publishedCelebrations` without `where('ownerId', '==', uid)`.
5. Creating `/celebrations/{id}` with `ownerId` spoofed to another user's UID.
6. Creating `/celebrations/{id}` with unverified email (`email_verified: false`).
7. Creating `/celebrations/{id}` with a shadow field (`isAdmin: true`).
8. Creating `/celebrations/{id}` with forged client timestamp (`createdAt != request.time`).
9. Updating `/celebrations/{id}` to mutate immutable `ownerId` or `createdAt`.
10. Creating `/publishedCelebrations/{id}` without owning parent `/celebrations/{id}`.
11. Reading or writing `/users/{otherUid}/themes/{themeId}`.
12. Injecting oversized strings (>128 chars) into document IDs (`celebrationId`, `themeId`).
