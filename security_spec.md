# Security Specification — Catatan Keuangan

## Data Invariants
1. Every user document (`/users/{uid}`) and subcollection (`/users/{uid}/wallets/*`, `/cards/*`, `/transactions/*`, `/budgets/*`, `/notifications/*`, `/private/contact`) is strictly scoped to `request.auth.uid == uid` with `request.auth.token.email_verified == true`.
2. PII (`email`, `phone`) is isolated in `/users/{uid}/private/contact`, never stored on the root `/users/{uid}` document.
3. Root `/users/{uid}` requires a valid `pinHash` (length 6–128, SHA-256 hex digest) and composition target sum `targetPrimer + targetSekunder + targetTersier == 100`.
4. All document IDs (`userId`, `walletId`, `cardId`, `transactionId`, `budgetId`, `notificationId`) match `^[a-zA-Z0-9_\-]+$` (max 128 chars).
5. All `createdAt` and `updatedAt` fields are validated against `request.time`; `uid`, `id`, and `createdAt` are immutable on updates.
6. Bank card documents store only `last4` (4 digits) and metadata; full PAN and CVV are strictly rejected by `hasOnly(...)`.

## Dirty Dozen Adversarial Payloads
Verified in `firestone.rules.test.ts`:
1. Cross-user profile read (`userB` reading `/users/userA`) -> `PERMISSION_DENIED`
2. Cross-user PII read (`userB` reading `/users/userA/private/contact`) -> `PERMISSION_DENIED`
3. Cross-user collection list (`userB` listing `/users/userA/transactions`) -> `PERMISSION_DENIED`
4. Unverified email write (`email_verified: false`) -> `PERMISSION_DENIED`
5. Identity spoofing on create (`uid: 'userB'` under `/users/userA`) -> `PERMISSION_DENIED`
6. Shadow field injection (`isAdmin: true`) -> `PERMISSION_DENIED`
7. Composition target sum != 100 (`80 + 30 + 20`) -> `PERMISSION_DENIED`
8. Non-positive transaction amount (`-50000`) -> `PERMISSION_DENIED`
9. Path ID poisoning (`invalid id with spaces`) -> `PERMISSION_DENIED`
10. Immutable field mutation (`uid` changed on update) -> `PERMISSION_DENIED`
11. Client timestamp forgery (`createdAt` != `request.time`) -> `PERMISSION_DENIED`
12. Card secret injection (`cvv`, `fullCardNumber`) -> `PERMISSION_DENIED`
