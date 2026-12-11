# Security Specification — One Month of Us

## 1. Data Invariants
- Every document in `/keepsakes/{keepsakeId}` MUST belong to a verified authenticated creator (`ownerId == request.auth.uid`) and MUST contain zero PII (`email`, `phone`, `address`).
- `keepsakeId` MUST match `^[a-zA-Z0-9_\-]+$` with length between 12 and 128 characters.
- `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` MUST equal `request.time`.
- `list` queries on `/keepsakes` are strictly restricted to documents where `resource.data.ownerId == request.auth.uid`.
- Every string field enforces explicit `minLength` and `maxLength` bounds synchronized with `firebase-blueprint.json`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/keepsakes/validKeepsakeId123` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) `create` on `/keepsakes/validKeepsakeId123` -> `PERMISSION_DENIED`.
3. Identity spoofing `create` where `ownerId != request.auth.uid` -> `PERMISSION_DENIED`.
4. Shadow field injection (`isAdmin: true`) on `create` or `update` -> `PERMISSION_DENIED`.
5. Client-forged `createdAt` or `updatedAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`.
6. Non-owner `update` on another user's keepsake -> `PERMISSION_DENIED`.
7. Non-owner `delete` on another user's keepsake -> `PERMISSION_DENIED`.
8. Changing immutable `ownerId` or `createdAt` during `update` -> `PERMISSION_DENIED`.
9. Oversized `message` (> 4000 chars) or oversized `quote` (> 500 chars) -> `PERMISSION_DENIED`.
10. Invalid `unlockAt` format (e.g. `"tomorrow"`) failing `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$` -> `PERMISSION_DENIED`.
11. ID poisoning on `create`/`get` with invalid path characters or oversized ID (> 128 chars) or short guessable ID (< 12 chars) -> `PERMISSION_DENIED`.
12. Unscoped `list` query without `where('ownerId', '==', auth.uid)` -> `PERMISSION_DENIED`.
