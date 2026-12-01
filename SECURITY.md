# Security and data-breach response

Internal runbook for security incidents and personal-data breaches affecting the TNSF application (public website,
API and admin portal). Review it at least once a year.

## Reporting a vulnerability

Report privately to the TNSF technical contact (fill in the address before launch: **TODO**). Please give us reasonable
time to fix before any disclosure, do not access data that is not your own, and do not run automated scanners against
production.

## Roles

| Role | Owner | Responsibility |
|------|-------|----------------|
| Incident lead | _to be named_ | Owns the response, decides severity, approves communications |
| Technical responder | _to be named_ | Containment, forensics, fix, restore from backup |
| Data-protection contact | _to be named_ | Notifies affected people and the regulator, keeps the record |

## What the application already does

- Sessions are signed JWTs in **HttpOnly, SameSite=Strict** cookies; the user, role and permissions are re-read from the
  database on every request, and a password change revokes older sessions (`src/app/api/middleware/auth.ts`).
- State-changing `/api` calls need a same-origin request **and** the CSRF header (`src/proxy.ts`).
- Uploads are checked by file signature and size; user text is cleaned before it is stored or shown.
- Secrets live only in `.env` / the host environment, never in the repository or the browser bundle.

## Response steps

1. **Contain**: rotate `LOGIN_TOKEN_SECRET` (signs everyone out), the database password and any exposed key
   (Razorpay, mail). Disable the affected account or route if needed.
2. **Assess**: what data, whose, since when. Check the application and database logs.
3. **Fix**: patch, add a regression test in `tests/api`, deploy.
4. **Notify**: affected people and the regulator within the legal time limit; record the decision and the times.
5. **Review**: write down the cause and what changes so it cannot repeat.

## Backups

Keep a daily database backup and a copy of `storage/uploads` (or the storage account). Test a restore twice a year.
