# Blocks usage: FixFlow

This app is one Blocks project behind hosted sign-in. The plan's "Built with" lines are kept below; each
feature's Blocks work is worked out from what it does.

## Shared foundation (all features)

- **Sign-in**: hosted OIDC login wired by the scaffold (`blocks-iam-sso-oidc-implementation` kept, not rebuilt). One "Sign in" button; no sign-up for this invite-only app.
- **Roles**: Dispatcher, Technician, Manager, created with `blocks iam roles create` (`blocks-iam-access-control`). No app-specific people permissions (no in-app people screens in this version).
- **Records**: every business record is a Blocks Data schema (`blocks-data-gateway-configuration` for schema + `rules.json`, `blocks-data-gateway-crud` for app reads/writes). Access per operation written in `blocks/data/rules.json`.
- **Languages**: English only; this app's words live in module `app-27674db5` (`blocks-localization-configuration`, `blocks-localization-implementation`).

## AC-01 Sign in and out

- **Blocks work**: hosted sign-in (scaffold), roles guard every screen (Reader needs one of Dispatcher/Technician/Manager); no-role page.
- **The plan left out**: nothing.
- **Skills**: `blocks-iam-access-control` (roles), `blocks-iam-sso-oidc-implementation` only if login misbehaves.

## CU-01 Customer list with search

- **Blocks work**: Customer schema; read for dispatcher/manager (all) and technician (customers of their jobs), write/edit/delete for dispatcher/manager. Search and paging are app-side over the SDK list.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## CU-02 Customer page with sites, equipment and job history

- **Blocks work**: Site and Equipment schemas (each a reference to customer/site); job history read from Job. Access matching the customer feature.
- **The plan left out**: nothing (equipment has no photo: no files).
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## JB-01 Add and edit a job

- **Blocks work**: Job schema (customer, equipment, priority, due date, scheduled start, duration, technician, status, per-role access). Checklist items created with the job are ChecklistItem rows.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## JB-02 Job status moves and timeline

- **Blocks work**: Job.status updated within allowed moves (enforced in app); TimelineEntry schema written on every change, read by anyone who sees the job; people cannot edit/delete timeline rows (delete access refused by policy).
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## DS-01 Dispatch board

- **Blocks work**: reads Job rows by status; drag writes Job.status + a TimelineEntry. Same role limits as status moves.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-crud`.

## DS-02 Weekly calendar per technician

- **Blocks work**: reads Job scheduled start/duration/technician; technician sees own column (app filter + record access).
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-crud`.

## MJ-01 My jobs on a phone

- **Blocks work**: Job read/status for the assigned technician; ChecklistItem schema (label, ticked, who, when).
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## MJ-02 Log hours, parts used and notes on a job

- **Blocks work**: HoursEntry, PartUsed, Note schemas; PartUsed writes a StockChange and lowers Part.stockCount (app-side, atomic enough for this version). Notes go to the Timeline too.
- **The plan left out**: concurrent stock races are worked out in the app (no transactions on the gateway).
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## PT-01 Parts inventory

- **Blocks work**: Part schema (stock, reorder level, price) and StockChange schema (who, when, reason). Dispatcher/manager write; technician reads.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## IN-01 Create an invoice from a finished job

- **Blocks work**: Invoice + InvoiceLine schemas; totals worked out in the app from hours and parts; invoice number is the next in order (app-side, from the list).
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-configuration`, `blocks-data-gateway-crud`.

## IN-02 Invoice list, printable page and paid status

- **Blocks work**: reads/updates Invoice status, paid on/by. Printable page is a browser print of a page.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-crud`.

## DB-01 Manager dashboard

- **Blocks work**: reads jobs and invoices, works out every figure/chart in the app; technician blocked by role.
- **The plan left out**: nothing.
- **Skills**: `blocks-data-gateway-crud`.

## AC-02 Sample data on first open

- **Blocks work**: a one-time seeding of real records (customers, parts, staff-ish names on jobs, jobs, invoices) through the SDK the first time an owner opens the app.
- **The plan left out**: staff are Blocks accounts; sample jobs name technicians by name only where an account doesn't exist yet (assumption).
- **Skills**: `blocks-data-gateway-crud`.
