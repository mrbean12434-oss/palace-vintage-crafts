# Testing: Emergent-managed Clerk (web)

On preview the app uses Clerk's development instance. Clerk's bot protection blocks sign-up and password sign-in from automated/headless browsers, and screenshot browsers may leave <SignIn/> loading. Both are expected, not bugs: never rewrite auth or drop Clerk because of them. Do not try to get past it with form automation, setSession, or handshake URLs.

Never print the Clerk secret key, never open /app/backend/.env with a view/cat tool.

## Backend (signed-in API calls)
Helpers already exist in /app/backend/tests/conftest.py: `bapi`, `test_user(name)`, `token_for(user)` and the pytest fixtures `admin`, `member` (each gives `{"id", "headers"}`), `mongo`.
Run: `cd /app/backend && python -m pytest tests -q` (17 tests, all passing).
Always send a `User-Agent` header to api.clerk.com.

Test users: admin+clerk_test@example.com (role admin), member+clerk_test@example.com (role member); roles and `"env": "preview"` are set in the `users` collection. Keep them after testing.

Role checks: member -> owner route 403; no token 401; a `role`/`id`/`is_deleted` sent in a request body is ignored; a user demoted in the database is denied on the next call; demoting the only admin answers 409; a doc with `"env": "other"` is not on the People tab and changing it answers 404.

## UI (signed-in screens)
If the browser tool lists a `session` parameter, pass `session="admin"` / `session="member"`. Before the call, write a new ticket to a file (never paste it into the script or URL):
```python
import sys; sys.path.insert(0, "/app/backend/tests"); import conftest
user = conftest.test_user("admin")
open("/tmp/clerk_ticket_admin", "w").write(conftest.bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"])
```
The browser script opens <preview_url>/sign-in, waits for `window.Clerk?.loaded`, then (Python Playwright):
```python
import os
f = "/tmp/clerk_ticket_admin"
ticket = open(f).read().strip() if os.path.exists(f) else None
if ticket: os.remove(f)  # single use
await page.evaluate("""async ({ticket, email}) => {
  const me = window.Clerk.user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (me === email.toLowerCase()) return;
  if (!ticket) throw new Error("no ticket for " + email);
  if (window.Clerk.session) await window.Clerk.signOut();
  const si = await window.Clerk.client.signIn.create({strategy: "ticket", ticket});
  await window.Clerk.setActive({session: si.createdSessionId});
}""", {"ticket": ticket, "email": "admin+clerk_test@example.com"})
```
Then go to /admin. Omit `session` for sign-up and sign-out checks. Manual sign-up: `+clerk_test` emails always get the verification code 424242.

Verify: owner API returns 401 without a token and 200 with the admin token; the Owner area renders for admin; a member sees "This area is for the shop owner."; sign-out returns to the public site.
