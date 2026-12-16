# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. A `UserProgress` document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Listing `/users` or `/users/{userId}/private` is strictly forbidden (`allow list: if false`) to prevent cross-user enumeration.
3. PII (`email`, `photoUrl`) is isolated in `/users/{userId}/private/account` and gated by parent document existence (`exists(/databases/$(database)/documents/users/$(userId))`) and strict ownership.
4. `ownerId` and `createdAt` are immutable after document creation (`incoming().ownerId == existing().ownerId`, `incoming().createdAt == existing().createdAt`).
5. `createdAt` and `updatedAt` must strictly equal `request.time` (server timestamps).
6. All arrays (`completedLevels`, `skippedLevels`, `unlockedHints`, `revealedAnswers`, `dailyCompletedDates`, `claimedSocials`, `recentTransactions`) are strictly bounded in size and typed, and no shadow/ghost keys are permitted.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated read**: `get(/users/alice)` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-user read**: `get(/users/alice)` signed in as `bob` -> `PERMISSION_DENIED`.
3. **Collection list attempt**: `list(/users)` signed in as `alice` -> `PERMISSION_DENIED`.
4. **Unverified email write**: `set(/users/alice, validPayload)` with `email_verified == false` -> `PERMISSION_DENIED`.
5. **Identity spoofing**: `create(/users/alice, { ...valid, ownerId: "bob" })` as `alice` -> `PERMISSION_DENIED`.
6. **Shadow/Ghost field injection**: `create(/users/alice, { ...valid, isAdmin: true })` -> `PERMISSION_DENIED`.
7. **Update shadow field**: `update(/users/alice, { isAdmin: true, updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
8. **Immutable `createdAt` tampering**: `update(/users/alice, { createdAt: oldTime - 1000, updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
9. **Client-forged `updatedAt`**: `update(/users/alice, { lightbulbs: 99, updatedAt: Timestamp.fromMillis(1234) })` -> `PERMISSION_DENIED`.
10. **Out-of-bounds level/currency poisoning**: `update(/users/alice, { currentLevel: 99999, updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
11. **Oversized array DoW poisoning**: `update(/users/alice, { completedLevels: [1..2000], updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
12. **Orphaned private PII write / wrong docId**: `create(/users/alice/private/other, validPrivate)` or `create(/users/alice/private/account)` before `/users/alice` exists -> `PERMISSION_DENIED`.
