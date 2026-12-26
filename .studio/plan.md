# Plan 1 · First version

FixFlow gives the repair company one place for customers, their equipment, every job and where it stands, the parts used, and the invoice at the end, with a phone page for technicians and a dashboard for the manager. The first version comes filled with a realistic week of work so every screen is alive from the first sign-in.

**The plan as its people wrote it**: build what it says, as it says it.

## What changes

- **Customers**: a searchable customer list, and a page per customer with their sites, equipment and full job history.
- **Jobs**: add and edit a job with customer, equipment, priority, due date, scheduled time and technician, and a list with filters.
- **Job status and timeline**: only the sensible status moves are allowed, and every change is kept with who did it and when.
- **Dispatch board**: one column per status, a card per job, dragged along to move work forward.
- **Week calendar**: one column per technician, with a warning when two of their jobs overlap.
- **My jobs**: the technician's phone page to start a job, tick the checklist, log hours, add parts used and write notes.
- **Parts**: stock count, reorder level and price, with a low stock flag and stock taken out as parts are used.
- **Invoices**: created from a finished job out of labour and parts with tax, a printable page and a paid or unpaid status.
- **Dashboard**: open jobs, overdue jobs, average time to finish, revenue by month and jobs per technician, for a chosen date range.
- **Sign in**: only people the company adds get in, each with a dispatcher, technician or manager role.

## How it works

### A dispatcher starts the day

1. Signs in and lands on the **Dashboard**, then opens **Dispatch**.
2. Sees every job in its column: New, Assigned, In progress, Waiting for parts, Done, Invoiced.
3. Drags a card into the next column it is allowed to move to.
4. Opens **Calendar** to check the week per technician and spots the overlap warning before it bites.
5. Takes a call, opens **Customers**, searches the name and taps the row.
6. On the customer page sees their sites, their equipment and every job ever done for them.
7. Taps **Add job**, picks the customer and their equipment, sets priority and dates, assigns a technician and saves.

### A technician on site

1. Opens **My jobs** on the phone and sees today's work.
2. Taps a job, reads the site address, the equipment and what is wrong.
3. Taps **Start job**, and the job shows In progress.
4. Ticks the checklist as each step is done.
5. Taps **Log hours** with the minutes spent, and **Add part** for what came off the van.
6. Taps **Add note** to write down what was found.
7. Taps **Done** once the checklist is complete.

### The office gets paid

1. Opens the **Done** job and taps **Create invoice**.
2. Checks the labour from the logged hours and the parts lines, changes the rate or tax if needed.
3. Taps **Save invoice**; the job moves to Invoiced and the invoice gets the next number.
4. Opens **Invoices**, finds it, and taps **Print** for a one page invoice.
5. Taps **Mark paid** when the money lands.

### The manager on a Monday

1. Opens **Dashboard** and picks **Last month** in the date filter.
2. Reads open jobs, overdue jobs, average time to finish and revenue.
3. Looks at revenue by month over the last six months.
4. Reads jobs per technician to see who is loaded and who is free.
5. Taps a bar to open the jobs behind it.

## What Studio assumed

- Each job has a scheduled start and a 60 minute duration by default, so the week calendar can draw it and spot overlaps.
- Labour is 45.00 an hour and tax is 20%, both changeable on each invoice before saving.
- Prices, hours and totals are in euros.
- Every job starts with four checklist items: Isolate power, Inspect and test, Replace parts, Test and clean up.
- Only a dispatcher or a manager moves a job to Invoiced.
- Revenue on the dashboard counts paid invoices by the month they were created.
- The first version comes filled with sample data: 6 customers, 8 parts, 4 staff, 12 jobs across every status and 3 invoices.
- The app is in English, and this version has no customer portal, no emails and no photo attachments on jobs.

**What it must do**: each is checked when it is built.
- CU-01 AC1: When a dispatcher types "north" in **Search** on **Customers**, the list shows only customers whose name, contact, phone or email contains "north".
- CU-01 AC2: When a dispatcher taps **Save** with **Name** empty on **Add customer**, they see "Give the customer a name."
- CU-01 AC3: When a technician opens **Customers**, they see only the customers of jobs assigned to them.
- CU-02 AC1: When a dispatcher opens the customer page for a customer with 2 sites and 3 pieces of equipment, they see both sites and all 3 pieces of equipment, and the job history lists jobs newest first.
- CU-02 AC2: When a dispatcher taps **Save** on **Add site** with **Site name** empty, they see "Give the site a name."
- CU-02 AC3: When a dispatcher adds equipment of type Lift, the customer's **Equipment** list shows it under the site it was added to.
- JB-01 AC1: When a dispatcher picks a customer that has 3 pieces of equipment on **Add job**, the **Equipment** list offers exactly those 3.
- JB-01 AC2: When a dispatcher taps **Save** with **Due date** empty, they see "Pick a due date."
- JB-01 AC3: When a dispatcher saves a job with technician Sam Pike, the job's status reads **Assigned** and its timeline names Sam Pike and the person who assigned it.
- JB-02 AC1: When a technician opens **Change status** on their Assigned job, the menu offers **In progress** only.
- JB-02 AC2: When a technician picks **In progress**, the job's **Timeline** shows In progress, their name and the time.
- JB-02 AC3: When a technician tries to move their In progress job to Invoiced, they see "You can't move this job from In progress to Invoiced."
- DS-01 AC1: When a dispatcher drags a card from **In progress** into **Done**, the **Done** column shows that job and its timeline records the move with their name.
- DS-01 AC2: When a dispatcher drops a card from **In progress** into **Invoiced**, the card returns to **In progress** and they see "That move isn't allowed from In progress."
- DS-01 AC3: When a technician opens **Dispatch**, the cards are there and dragging one changes nothing.
- DS-02 AC1: When a dispatcher has two jobs for Sam Pike starting 09:00 and 09:30 with 60 minute durations, both blocks carry a warning and the week reads "2 jobs overlap for Sam Pike, Tuesday 10:00."
- DS-02 AC2: When a dispatcher edits one of them to start at 10:00, the warning disappears.
- DS-02 AC3: When a job has no assigned technician, it appears under **Unassigned** and not in a technician's column.
- MJ-01 AC1: When a technician opens **My jobs**, they see only the jobs assigned to them, and the first has a **Start job** button.
- MJ-01 AC2: When they tap **Start job**, the job's status reads **In progress** and the checklist shows 4 items.
- MJ-01 AC3: When they tap **Done** with one checklist item unticked, they see "Tick all 4 checklist items before finishing."
- MJ-02 AC1: When a technician logs 90 minutes on a job that already has 60, the job shows **2h 30m** of work.
- MJ-02 AC2: When a technician adds 2 of a part with stock 5, the part shows stock 3 and the job lists 2 at the part's price.
- MJ-02 AC3: When a technician adds 4 of a part with stock 2, they see "Only 2 of Filter drier in stock." and the stock stays 2.
- PT-01 AC1: When a dispatcher opens **Parts** and ticks **Low stock only**, the list shows only parts whose stock count is at or below their reorder level, each with a **Low stock** flag.
- PT-01 AC2: When a dispatcher saves a part with stock count 4 and reorder level 5, the list flags it **Low stock** and the screen reads "1 part at or below its reorder level."
- PT-01 AC3: When a technician uses 2 of a part with stock 5 on a job, the **Parts** list shows stock 3.
- IN-01 AC1: When a dispatcher taps **Create invoice** on a Done job with 2 hours logged and 1 part at 20.00, the invoice shows labour 90.00, parts 20.00, subtotal 110.00, tax 22.00 and total 132.00.
- IN-01 AC2: When a dispatcher opens a job at In progress, they see "Invoice after the job is Done." and no **Create invoice** button.
- IN-01 AC3: When a dispatcher taps **Save invoice**, the job's status reads **Invoiced** and the invoice number is the next in order.
- IN-02 AC1: When a dispatcher filters **Invoices** to **Unpaid**, only unpaid invoices show and the total of what they show is worked out from those rows.
- IN-02 AC2: When a dispatcher taps **Mark paid** on invoice INV-1004, its status reads **Paid** and the page shows their name and the date.
- IN-02 AC3: When a dispatcher taps **Print** on an invoice, the printable page shows the customer, the job title, every line, subtotal, tax and total on one page.
- DB-01 AC1: When a manager picks last month in the **Date range** filter, every figure and chart on the dashboard changes to that month only.
- DB-01 AC2: When a manager opens the dashboard with 4 jobs past their due date and not Done or Invoiced, the **Overdue jobs** figure reads 4.
- DB-01 AC3: When a technician opens the address of the dashboard, they see "This page is for managers."
- AC-01 AC1: When a visitor opens the app signed out, they see **Sign in** and no way to create an account.
- AC-01 AC2: When a technician signs in, they land on **My jobs**.
- AC-01 AC3: When a signed-in person with no role of this app opens it, they see "FixFlow is for invited people. Ask your manager for access."
- AC-02 AC1: When a dispatcher opens **Jobs** for the first time, they see 12 jobs across all six statuses, at least one Urgent and at least one past its due date.
- AC-02 AC2: When a manager opens **Dashboard** for the first time, **Revenue by month** shows bars for the last 6 months from the 3 sample invoices.
- AC-02 AC3: When a dispatcher opens **Parts**, 3 parts carry a **Low stock** flag.

**What this plan does**
- Adds CU-01 Customer list with search
- Adds CU-02 Customer page with sites, equipment and job history
- Adds JB-01 Add and edit a job
- Adds JB-02 Job status moves and timeline
- Adds DS-01 Dispatch board
- Adds DS-02 Weekly calendar per technician
- Adds MJ-01 My jobs on a phone
- Adds MJ-02 Log hours, parts used and notes on a job
- Adds PT-01 Parts inventory
- Adds IN-01 Create an invoice from a finished job
- Adds IN-02 Invoice list, printable page and paid status
- Adds DB-01 Manager dashboard
- Adds AC-01 Sign in and out
- Adds AC-02 Sample data on first open

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- CU-01 Customer list with search
  - sign-in: Staff sign in on the hosted sign-in page before seeing customers.
  - roles: Technicians see only their own customers; dispatchers and managers see all.
  - records: Keeps the customer list and the contact details on it.
- CU-02 Customer page with sites, equipment and job history
  - sign-in: Staff sign in before seeing customer pages.
  - roles: Only dispatchers and managers add sites and equipment.
  - records: Keeps sites and equipment and links every job to its customer.
- JB-01 Add and edit a job
  - sign-in: Staff sign in before adding jobs.
  - roles: Only dispatchers and managers add or edit jobs.
  - records: Keeps every job with its customer, equipment, priority and dates.
- JB-02 Job status moves and timeline
  - sign-in: Every timeline line names the person signed in when the job changed.
  - roles: Decides who may make which status move.
  - records: Keeps the status and the full timeline of each job.
- DS-01 Dispatch board
  - sign-in: Staff sign in before seeing the board.
  - roles: Only dispatchers and managers may drag cards.
  - records: Reads the jobs and saves each status change from the board.
- DS-02 Weekly calendar per technician
  - sign-in: Staff sign in before seeing the week.
  - roles: Technicians see only their own column.
  - records: Reads the scheduled start and duration of each job to draw the week.
- MJ-01 My jobs on a phone
  - sign-in: Shows each technician only their own jobs.
  - roles: Only the assigned technician starts and finishes the job.
  - records: Keeps the checklist and the job status.
- MJ-02 Log hours, parts used and notes on a job
  - sign-in: Every hour, part and note is kept with who recorded it.
  - roles: Technicians only touch their own jobs.
  - records: Keeps the hours, parts used and notes on each job.
- PT-01 Parts inventory
  - sign-in: Every stock adjustment keeps the name of the person who made it.
  - roles: Only dispatchers and managers change stock and prices.
  - records: Keeps the part list, the stock counts and the stock history.
- IN-01 Create an invoice from a finished job
  - sign-in: Every invoice keeps who created it and who marked it paid.
  - roles: Only dispatchers and managers create invoices.
  - records: Keeps invoices, their lines and their totals.
- IN-02 Invoice list, printable page and paid status
  - sign-in: Shows the invoice and keeps who marked it paid.
  - roles: Technicians cannot mark an invoice paid.
  - records: Reads and updates the invoice list and paid status.
- DB-01 Manager dashboard
  - sign-in: Shows the dashboard to signed-in staff.
  - roles: Technicians cannot open the dashboard; dispatchers miss the technician chart.
  - records: Works out every figure and chart from jobs and invoices.
- AC-01 Sign in and out
  - sign-in: People sign in on the hosted sign-in page and come back signed in.
  - roles: Only Dispatcher, Technician and Manager open the app.
- AC-02 Sample data on first open
  - records: Fills the app's records with a realistic first week so no screen is empty.

**Build steps**
- [ ] **T01 Sign in, roles and the customers list** — Covers AC-01 (Sign in and out), CU-01 (Customer list with search), PT-01 (Parts inventory). Done when AC-01 AC1–AC3, CU-01 AC1–AC3 and PT-01 AC1–AC2 hold
- [ ] **T02 The customer page with sites, equipment and job history** — Covers CU-02 (Customer page with sites, equipment and job history). Done when CU-02 AC1–AC3 hold
- [ ] **T03 Adding jobs and listing them** — Covers JB-01 (Add and edit a job). Done when JB-01 AC1–AC3 hold
- [ ] **T04 Status moves and the job timeline** — Covers JB-02 (Job status moves and timeline). Done when JB-02 AC1–AC3 hold
- [ ] **T05 The dispatch board and the week calendar** — Covers DS-01 (Dispatch board), DS-02 (Weekly calendar per technician). Done when DS-01 AC1–AC3 and DS-02 AC1–AC3 hold
- [ ] **T06 My jobs on a phone, with hours, parts used and notes** — Covers MJ-01 (My jobs on a phone), MJ-02 (Log hours, parts used and notes on a job). Done when MJ-01 AC1–AC3 and MJ-02 AC1–AC3 hold
- [ ] **T07 Invoices from finished jobs, printable and paid** — Covers IN-01 (Create an invoice from a finished job), IN-02 (Invoice list, printable page and paid status). Done when IN-01 AC1–AC3 and IN-02 AC1–AC3 hold
- [ ] **T08 The manager dashboard** — Covers DB-01 (Manager dashboard). Done when DB-01 AC1–AC3 hold
- [ ] **T09 Sample data so every screen is alive** — Covers AC-02 (Sample data on first open). Done when AC-02 AC1–AC3 hold

This run builds T01, T02, T03, T04, T05, T06, T07, T08, T09, one step at a time: Studio gives you each step when the one before it is done.
