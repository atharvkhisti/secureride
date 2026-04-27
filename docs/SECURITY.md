# Security Implementation Details

This document explains the security mechanisms implemented in the SecureRide application, based on Defense-in-Depth principles and the STRIDE threat model.

## 1. Network Layer Security
*   **Implementation**: Helmet middleware (`server/src/middleware/securityHeaders.js`).
*   **What it does**: Sets strict HTTP headers (CSP, HSTS, X-Frame-Options).
*   **Prevents**: XSS (by restricting script sources), Clickjacking, MIME-sniffing.
*   **STRIDE**: Information Disclosure, Tampering.

## 2. Authentication
*   **Implementation**: JWT with expiration + bcrypt hashing (`server/src/middleware/auth.js`, `User.js`).
*   **What it does**: Verifies the identity of the user on every protected request. Passwords are salted (12 rounds) and never stored or transmitted in plain text.
*   **Prevents**: Spoofing, Session Hijacking.
*   **STRIDE**: Spoofing.

## 3. Authorization & RBAC
*   **Implementation**: Custom RBAC middleware (`server/src/middleware/rbac.js`).
*   **What it does**: Checks `req.user.role` against allowed roles before granting access to endpoints.
*   **Prevents**: Elevation of Privilege (e.g., Rider accessing Driver API).
*   **STRIDE**: Elevation of Privilege.

## 4. Input Validation
*   **Implementation**: Joi schemas & validation middleware (`server/src/middleware/validate.js`).
*   **What it does**: Strictly defines allowed shapes, types, and constraints for all incoming payload data. Discards unknown properties.
*   **Prevents**: Malformed input, Buffer Overflows, Business logic bypass.
*   **STRIDE**: Tampering.

## 5. Injection Protection (NoSQL)
*   **Implementation**: `express-mongo-sanitize` + Mongoose ORM.
*   **What it does**: Strips `$` and `.` characters from `req.body`, `req.query`, and `req.params` which are used in MongoDB operators.
*   **Prevents**: NoSQL Injection attacks.
*   **STRIDE**: Tampering, Information Disclosure.

## 6. XSS Protection
*   **Implementation**: `sanitize-html` backend middleware + DOMPurify frontend utility + Helmet CSP.
*   **What it does**: Strips all HTML tags from incoming string data on the backend, and sanitizes rendered data on the frontend.
*   **Prevents**: Stored XSS, Reflected XSS.
*   **STRIDE**: Tampering.

## 7. IDOR Prevention (Insecure Direct Object Reference)
*   **Implementation**: UUID v4 primary keys + Ownership middleware (`server/src/middleware/ownership.js`).
*   **What it does**: Uses unpredictable UUIDs instead of sequential IDs (preventing enumeration). Ownership middleware explicitly verifies that the logged-in user owns the resource they are trying to access.
*   **Prevents**: Unauthorized data access, Enumeration.
*   **STRIDE**: Information Disclosure.

## 8. Account Takeover (ATO) Protection
*   **Implementation**: Rate Limiting (`server/src/middleware/rateLimiter.js`) + Account Lockout (`auth.controller.js`).
*   **What it does**: Limits global API requests, and strictly limits auth attempts. Locks an account for 15 minutes after 5 failed login attempts.
*   **Prevents**: Brute-force attacks, Credential Stuffing, DoS.
*   **STRIDE**: Spoofing, Denial of Service.

## 9. Logging & Auditing
*   **Implementation**: Custom Audit Logger (`server/src/middleware/auditLogger.js`) + Winston.
*   **What it does**: Logs every critical action (login success/fail, ride booking, unauthorized access) to the database with IP, user agent, and timestamp.
*   **Prevents**: Lack of traceability.
*   **STRIDE**: Repudiation.

## 10. Data Exposure Prevention
*   **Implementation**: Error Handler (`server/src/middleware/errorHandler.js`) + Mongoose `select: false`.
*   **What it does**: Ensures stack traces are never leaked in production. Ensures password hashes are never returned in standard database queries.
*   **Prevents**: Information leakage.
*   **STRIDE**: Information Disclosure.
