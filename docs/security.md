# Security Notes

Inspectra includes the following application security controls:

- JWT access tokens with refresh token rotation.
- Password hashing with bcrypt.
- Helmet HTTP response hardening.
- Strict CORS configuration through `CLIENT_URL`.
- Express rate limiting for all API routes.
- MongoDB operator sanitization.
- XSS input sanitization.
- Centralized error handling with production-safe responses.
- Role field support for admin, analyst, and viewer accounts.
- Winston logs for application, scanner, proxy, authentication, and errors.

The proxy and scanner are powerful tools. Run them only against systems you own or are authorized to test.
