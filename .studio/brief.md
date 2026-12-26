# Product brief

What it's made of:
**An app (only people you invite sign in).**
- An app behind sign-in: the starter's hosted sign-in guards every screen.
- Sign-in: only people an admin adds; no "Create an account" link. Accounts are the project's (another app may let people sign up), so signed in is not enough: every screen also requires one of the roles the features name, and anyone without one sees a plain "This app is for invited people" page. People are added in the Blocks console, or on an invite screen when a feature asks for one; they activate from an emailed link, which needs the project's mail set up.
- Staff-only screens are a role inside the app under their own path (e.g. `/manage`), guarded by that role.

**What it's for**
FixFlow runs the day for a company that repairs air conditioners, lifts and generators: who the customer is, which equipment sits where, every job and where it stands, the parts the van needs and the invoice at the end.

Dispatchers keep the day moving, technicians do the work from a phone, and the manager sees how the week and the money are going.

**Who uses it**
- Dispatcher: Keeps customers, their sites and equipment; creates and assigns jobs; runs the dispatch board and the week's calendar; keeps parts stock and creates invoices.
- Technician: Sees only their own jobs on a phone: starts and finishes them, ticks the checklist, logs hours, adds parts used and writes notes.
- Manager: Does everything a dispatcher does, moves jobs to Invoiced, and gets the dashboard with open and overdue jobs, finish time, revenue by month and jobs per technician.

**In this version**
First version: customers with search and a page per customer showing sites, equipment and full job history; jobs with priority, due date, technician, status moves and a timeline of every change; a drag and drop dispatch board; a weekly calendar per technician that warns about overlaps; the technician's phone page to start a job, tick the checklist, log hours, add parts used and write notes; parts inventory with stock count, reorder level, price and low stock flags; invoices built from a finished job with tax, a printable page and Paid or Unpaid; the manager's dashboard with a date range. English only. Sample data so every screen looks alive on first open.

**Not in this version**
No customer sign-in or customer portal. No emails to customers. No file or photo attachments on jobs. No multiple currencies. No route planning or automatic job assignment. No purchase orders to suppliers. No recurring or repeat jobs.

**Words that matter**
- Job: One piece of work for one customer's equipment, with one status at a time.
- Done: The work is finished on site and the job is not yet invoiced.
- Invoiced: The job has an invoice; this is the last status.
- Scheduled start: The day and time a job is booked in for, used by the week calendar.
- Overlap: Two jobs of the same technician whose scheduled times share at least one minute.
- Low stock: A part whose stock count is at or below its reorder level.

**Decisions so far**
- Each job has a scheduled start and an expected duration (60 minutes by default) so the week calendar can show it and spot overlaps.
- Labour is 45.00 an hour and tax is 20%, both changeable on each invoice before saving.
- Prices and totals are in euros.
- Every job starts with the checklist Isolate power, Inspect and test, Replace parts, Test and clean up.
- Only a dispatcher or a manager moves a job to Invoiced.
- Revenue on the dashboard counts paid invoices by the month they were created.
- The first version comes filled with sample data: 6 customers, 8 parts, 4 staff, 12 jobs across every status and 3 invoices.

**Open questions (default taken)**
- Is the tax added on top of prices, or already inside them? Default: Added on top at 20%, changeable per invoice.
- Who may mark an invoice paid? Default: Any dispatcher or manager, with the date and their name kept.

**Tone**
Plain and workmanlike, on the technician's phone as short as possible.
