# US3 — Cookie authentication

Local HTTP tests exercise anonymous CSRF bootstrap, cookie/CSRF rotation, bodyless logout, denied Origin/CSRF, generic credential rejection, throttling, unconfirmed logout, idle renewal exclusions, and the absolute eight-hour deadline. Browser tests exercise sign-in, invalid credentials, refresh, hidden private content during restoration, expiry, logout, and switching accounts while work is active. State tests reject old account epochs and lock concurrent requests.

Observed loopback cookie attributes: HttpOnly, SameSite=Lax, Path=/, no Domain. The mock intentionally omits Secure on loopback HTTP and refuses production startup. Cookie values and passwords are not retained in evidence.

[Local check results](validation-results.json) cover the demo. Actual HTTPS cookies, provisioning, revocation, and live authorization remain [blocked](live.md).
