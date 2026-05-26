# Security Specification: EventPulse Firestore Database

This document details the Zero-Trust security rules, invariants, and threat modeling for the EventPulse application.

## 1. Data Invariants

- **Ownership Integrity**: An event cannot be updated or deleted by a user who is not its creator.
- **Registration Separation**: A user can only read, create, or update their own Registration document.
- **Relational Consistency**: A registration cannot refer to an event that doesn't exist, and the increment of `registeredCount` should be relational.
- **Strict Size/Type Bounds**: Values such as title strings and description strings have maximum sizes to prevent "Denial of Wallet" size attacks.
- **Server Timestamps**: Audit timestamps must be validated against `request.time`.

## 2. The "Dirty Dozen" Threat Payloads

The following payloads represent malicious attempts to bypass the security rules. All must result in `PERMISSION_DENIED`:

1. **Privilege Escalation on Create Event**: Non-creator attempting to set `creatorId` of someone else.
2. **Ghost Field Injection**: Creating an event with a hidden or unrequested field `isAdminApproved: true`.
3. **Event Identity Poisoning**: Creating an event with a 1.5KB string as the document ID.
4. **Registration Identity Spoofing**: Submitting a registration with `userId` of a different user.
5. **Rating Boundary Violation**: Submitting a registration with `rating: 10` or `rating: -1` (valid boundaries are 1-5).
6. **Max Capacity Buffer Overflow**: Forcing a 'Confirmed' status registration when the event's capacity has already been exceeded.
7. **Bypassing Immutable Field**: An attacker attempting to update an event's original `creatorId` during an update.
8. **Anomalous Relational Verification**: Creating a registration for an event ID `e_nonexistent` which doesn't exist.
9. **Zero-Trust Metadata Hijacking**: Forcing historical timestamp variables (`createdAt`, `updatedAt`) to a client-controlled date in the past (e.g. `2010-01-01`).
10. **Unbounded String Size Attack**: Creating a 1MB event name to trigger billing exhaustion.
11. **Bypassing Email Verification**: Writing to the database while `email_verified == false`.
12. **Malicious Query Scrape**: Standard listing query without filters on `userId` to dump all registered attendees.

## 3. Threat Spec & Rules Test Mockup

We will draft the standard rules in `firestore.rules` and test rules using safe constraints in our code. Below is our formal rule specification.
