# Security Specification for Resume Builder App

## 1. Data Invariants
- **User Ownership Invariant**: A user profile document `/users/{userId}` can only be accessed, created, or updated by the authenticated user whose `request.auth.uid == userId`.
- **Subcollection Invariant**: Resumes under `/users/{userId}/resumes/{resumeId}` belong strictly to `{userId}`. `request.auth.uid` must equal `{userId}` and `resource.data.userId == request.auth.uid`. Cross-user inspection, querying, creation, updating, or deletion is strictly denied.
- **Identity Spoofing Guard**: The `userId` property within any document must match `request.auth.uid` on creation and must remain immutable on updates.
- **Default Deny**: All unmapped paths (`/{document=**}`) are rejected by default.
- **Temporal Integrity**: `createdAt` and `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Threat Payloads (Must be rejected)
1. **Unauthenticated Read/Write**: Attempting to read or write any user or resume doc with `request.auth == null`.
2. **Cross-User Profile Hijack**: Authenticated user `attacker_123` attempting to write to `/users/victim_456`.
3. **Cross-User Resume Query**: Authenticated user `attacker_123` attempting to list or read `/users/victim_456/resumes`.
4. **Cross-User Resume Create**: Authenticated user `attacker_123` attempting to create a doc in `/users/victim_456/resumes/res_1`.
5. **UserId Spoofing on Resume Create**: Authenticated user `attacker_123` setting `userId: "victim_456"` in `/users/attacker_123/resumes/res_1`.
6. **Owner Modification on Update**: Attempting to update `userId` from `attacker_123` to another user.
7. **Junk ID Attack**: Attempting to create a document with an ID containing illegal characters or length > 128 characters.
8. **Shadow Field Injection**: Injecting unauthorized root fields into `UserProfile` (e.g., `isAdmin: true`, `verified: true`).
9. **Unbounded Data Flooding**: Injecting title or string values greater than max length limits.
10. **Terminal State / Mutation Gap**: Corrupting `createdAt` timestamp during an update operation.
11. **Blanket Query Scraping**: Attempting a collectionGroup query across all users' resumes.
12. **Catch-All Probe**: Attempting to read arbitrary internal paths like `/config` or `/admin` without permissions.
