# Plan 2 · Fix sign-in: openid scope and redirect addresses

The registration behind sign-in had no scope, so the hosted page turns everyone away with "scope must include 'openid'". It keeps its existing id and redirect addresses, with https://pbshha-exjcj.dev.slsblx.com/login/callback among them. It stays the identity provider and allows openid, profile and offline_access. Only the registration changes; no app page changes.

**Build steps**
- [ ] **T10 Fix sign-in: openid scope and redirect addresses** — Sign in fails on the live app and in the preview with: scope must include 'openid'. Cause: this app's sign-in client 7588e5e7-cf6a-4762-be24-6f88026bb478 was registered without a scope, so its allowedScopes is only offline_access. Please fix only that. 1) Read the client with: blocks auth oidc-clients get 7588e5e7-cf6a-4762-be24-6f88026bb478 --json. 2) Update that same client using --item-id with --scope "openid profile" and --allowed-scopes openid,profile,offline_access, public client type, PKCE required, auto redirect on, still registered as identity provider. Keep every redirect address it has now, and make sure https://pbshha-exjcj.dev.slsblx.com/login/callback is one of them. 3) Read it again and tell me the final scopes and redirect addresses. Do not create a new client and do not change any app code. Done when The app does what the owner asked: Sign in fails on the live app and in the preview with: scope must include 'openid'. Cause: this app's sign-in client 7588e5e7-cf6a-4762-be24-6f88026bb478 was registered without a scope, so its allowedScopes is only offline_access. Please fix only that. 1) Read the client with: blocks auth oidc-clients get 7588e5e7-cf6a-4762-be24-6f88026bb478 --json. 2) Update th…

Build now: T10

## The project

This app is one of 1 in this project; they share sign-in, roles, record types (Data schemas), files and translations.

Reuse these record types; never create a second one under a similar name, and never change one another app keeps (push only the schemas this plan owns):
- ChecklistItem (kept by this app): jobId, label, ticked, position, tickedByName
- Customer (kept by this app): name, contactName, phone, email, notes
- Equipment (kept by this app): name, equipType, makeModel, serialNumber, siteId, customerId
- HoursEntry (kept by this app): jobId, minutes, note, loggedByName
- Invoice (kept by this app): number, jobId, jobTitle, customerId, customerName, labourHours, hourlyRate, subtotal, taxRate, taxAmount and 6 more
- InvoiceLine (kept by this app): invoiceId, description, quantity, unitPrice, position
- Job (kept by this app): title, customerId, customerName, equipmentId, equipmentName, priority, dueDate, scheduledStart, durationMinutes, technicianId and 3 more
- Note (kept by this app): jobId, text, authorName
- Part (kept by this app): name, stockCount, reorderLevel, price
- PartUsed (kept by this app): jobId, partId, partName, quantity, unitPrice, addedByName
- Site (kept by this app): siteName, address, customerId
- StockChange (kept by this app): partId, delta, reason, changedByName
- TimelineEntry (kept by this app): jobId, kind, text, actorName, createdAt


Roles in the project: System User. Reuse them by name; don't create a second Organiser or an Admin beside an Administrator.
