# Plan 3 · Real names and page names in the app frame

The frame shows the signed-in person's real name, initials and role instead of Mira Hald, highlights the page they are on instead of always Dispatch, names the current page in the header instead of JOBS, counts real open jobs in the Jobs badge with no badge when unknown, and lists only the menu items their role may open. The dashboard shows an error with Retry, not zeros.

**What this plan does**
- Changes DB-01 Manager dashboard
- Adds AC-03 The app frame shows who is signed in

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- DB-01 Manager dashboard
  - sign-in: Shows the dashboard to signed-in staff.
  - roles: Technicians cannot open the dashboard; dispatchers miss the technician chart.
  - records: Works out every figure and chart from jobs and invoices.
- AC-03 The app frame shows who is signed in
  - sign-in: Knows which person is signed in, for their name, initials and role.
  - roles: Decides which menu items each person sees.
  - records: Counts the open jobs for the badge beside Jobs.

**Build steps**
- [ ] **T11 Real names and page names in the app frame** — Covers DB-01 (Manager dashboard), AC-03 (The app frame shows who is signed in). Done when The app does what the owner asked: The app frame shows the design's placeholder values on every signed-in page. Please fix these in the shared shell (SidebarPart, HeaderPart, AppShell) and remove the hard-coded defaults: 1) The bottom of the sidebar always says Mira Hald, Manager, MH; show the signed-in person's real name, initials and app role. 2) Dispatch is always the highlighted menu item; hi…

Build now: T11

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
