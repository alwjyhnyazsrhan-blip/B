# Security Specification & Adversarial TDD for Ocean Kings (ملوك الأعماق)

## 1. Data Invariants
1. **User Ownership**: A user profile document stored at `/users/{userId}` can only be read or written by the authenticated user whose `request.auth.uid` matches the `{userId}` wildcard.
2. **Identity Integrity**: The `userId` field inside the payload must exactly match the authenticated user's `uid`.
3. **Temporal Integrity**: All write operations must validate that the `updatedAt` field matches the official `request.time` server timestamp.
4. **Volumetric Boundaries**: Keys, numeric limits (e.g., levels, storage), and sizes of nested arrays/maps must stay within specified bounds to prevent denial of wallet attacks.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following 12 payloads are designed to bypass system rules. All must be rejected with `PERMISSION_DENIED`.

### Payload 1: Identity Spoofing (Writing to another user's path)
Attempting to create or update another captain's stats to steal their progress.
- **Path**: `/users/legit_captain_123`
- **Auth**: `uid = hacker_456`
- **Result**: `PERMISSION_DENIED`

### Payload 2: Self-Allocated Gold/Gems (Privilege Escalation)
Attempting to set astronomical values of gold and gems to ruin the in-game economy.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "gold": 999999999, "gems": 999999999 }`
- **Result**: `PERMISSION_DENIED`

### Payload 3: Spoofed Server Timestamp
Bypassing cooldown timers or activity checks by providing a client-side timestamp in the future.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "updatedAt": "2030-01-01T00:00:00Z" }`
- **Result**: `PERMISSION_DENIED`

### Payload 4: Invalid Email / Unverified Email Bypass
Attempting to save state without a verified Google email address.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`, `email_verified = false`
- **Result**: `PERMISSION_DENIED`

### Payload 5: Missing Required Keys (Structure Corruption)
Attempting to write a corrupted profile document lacking mandatory fields like `username`.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "gold": 100 }`
- **Result**: `PERMISSION_DENIED`

### Payload 6: Shadow Field Injection ("Ghost Field" Attack)
Attempting to inject a non-whitelisted admin-override field into the user profile.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "isAdmin": true, "vipStatus": "unlimited" }`
- **Result**: `PERMISSION_DENIED`

### Payload 7: Negative Gold/Gems (Underflow Attack)
Injecting negative integer values to corrupt state transitions.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "gold": -500 }`
- **Result**: `PERMISSION_DENIED`

### Payload 8: Excessive Size (Denial of Wallet)
Writing an extremely long username or massively bloated arrays to waste database space.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "A".repeat(1000000) }`
- **Result**: `PERMISSION_DENIED`

### Payload 9: Path Variable Poisoning
Using malicious path structures to probe directory traversals.
- **Path**: `/users/../../system_admins`
- **Auth**: `uid = hacker_456`
- **Result**: `PERMISSION_DENIED`

### Payload 10: Array Poisoning
Adding non-string structures or oversized objects into whitelisted list keys like `ships`.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "ships": [ { "id": 123 }, "malicious_string" ] }`
- **Result**: `PERMISSION_DENIED`

### Payload 11: Unauthenticated Read
Reading any captain's profile without an active Firebase session.
- **Path**: `/users/legit_captain_123`
- **Auth**: `null`
- **Result**: `PERMISSION_DENIED`

### Payload 12: Terminal State Locking Bypass
Attempting to modify protected system-generated fields.
- **Path**: `/users/hacker_456`
- **Auth**: `uid = hacker_456`
- **Payload**: `{ "userId": "hacker_456", "username": "Hacker", "crewServices": { "luck": true, "police": true }, "updatedAt": "request.time" }` (Where whitelisted transitions must restrict updates to specific fields).
- **Result**: `PERMISSION_DENIED`

---

## 3. Test Runner
We will configure `firestore.rules` and assert that any attempts violating these 12 rules result in rejection. The final verified rules are written directly to `firestore.rules`.
