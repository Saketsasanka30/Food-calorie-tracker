# Security Specification & Payload-First Threat Model

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}` and its subcollections (`meals`, `scans`, `favorites`, `dailyMetrics`) is owned exclusively by `userId`. No user can read, list, create, update, or delete another user's nutrition profile, PII, or food logs.
2. **Email Verification Mandate**: All mutations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**: `uid` / `userId` and `createdAt` cannot be altered after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
4. **Master Gate Parent Existence**: Subcollection creations under `/users/{userId}/...` verify parent `/users/{userId}` exists (`exists(...)`) or belong strictly to the authenticated owner path.
5. **Bounded Strings & Arrays**: Every string field has strict `.size()` bounds and arrays (`allergies`, `ingredients`) are bounded (`<= 15` / `<= 20`) to prevent resource exhaustion.
6. **Path Variable Hardening**: All `{userId}`, `{mealId}`, `{scanId}`, `{favId}`, and `{dateKey}` path parameters must match `isValidId()`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Cross-Tenant Profile Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Cross-Tenant Meal Create**: User B attempts `create(/users/userA/meals/m1)` -> `PERMISSION_DENIED`.
3. **UID Spoofing on Create**: User A sets `userId: "userB"` in meal payload -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: User A adds `isAdmin: true` or `extraField: "x"` to profile -> `PERMISSION_DENIED` (`hasOnly` check fails).
5. **Unverified Email Write**: Token with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
6. **Negative Calorie / Weight Poisoning**: Meal payload has `calories: -500` or `quantity: 0` -> `PERMISSION_DENIED`.
7. **1MB String Overflow**: Meal `name` has 5000 chars -> `PERMISSION_DENIED`.
8. **Unbounded Array Attack**: `ingredients` list has 50 items -> `PERMISSION_DENIED`.
9. **Immutable `createdAt` Tamper**: Update modifies `createdAt` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Create sends client-side timestamp instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
11. **Malformed Document ID**: `mealId` is `"../admin"` or 300 chars -> `PERMISSION_DENIED`.
12. **Blanket Collection Listing**: Attempting `list(/users)` -> `PERMISSION_DENIED`.
