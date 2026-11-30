# v0.2 security foundation (not production ready)
The existing npm start demo remains isolated and is NOT connected to this database.
Apply security-foundation.sql only to a fresh disposable local Supabase database using the local SQL editor or psql. Do not run against existing projects. Create two synthetic organizations and users through local Auth; provision memberships as database administrator. Never grant membership writes to ordinary clients. Use user access tokens, not service keys, for application requests.
 
Acceptance tests (must be executed before integration):
- Authenticate as agent A; select tickets, messages, events, rules and members from organization B: no rows.
- Attempt insert into organization B and RPC update of B: denied.
- Authenticate as customer A; select another customer's tickets or internal messages: no rows. Attempt internal message insert: denied.
- Attempt direct ticket updates, event insert/update/delete and message update/delete as authenticated: denied.
- Call desk_update_ticket twice with same expected version: second call must fail with conflict.
- Attempt assignment to foreign organization or customer via RPC: denied. Direct ticket creation owner role validation remains a follow-up; avoid assigning at creation until hardened.
- Verify anonymous access denied; verify audit events written on ticket creation, update and message creation.
- Verify role revocation takes effect on next query.
 
Remaining gates: execute SQL tests and advisors, authenticated frontend/API integration, atomic reply idempotency and concurrency, attachment storage, email threading and loop prevention, approved policy workflow, tenant-filtered AI retrieval and backups. No real records or policy documents until authorization. Database administrator can still modify audit history; immutable external retention is a later requirement.
