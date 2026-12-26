# FixFlow build plan

Durable dev record. One line per item; skill in parentheses. `no skill` = plain UI. Steps follow `.studio/plan.md`.

## Branding & shell
- [x] App shell, tokens, design kit, brand (this app's shell port)
- [x] Colour mode Light/Dark/Auto with no flash (this app's shell)
- [x] Sign in, role guard, not-allowed page (blocks-iam-access-control)
- [x] Localization module app-27674db5, English (blocks-localization-configuration)

## Data and access
- [x] Customer, Site, Equipment, Part, StockChange schemas + rules (blocks-data-gateway-configuration)
- [x] Job, ChecklistItem, TimelineEntry schemas + rules (blocks-data-gateway-configuration)
- [x] HoursEntry, PartUsed, Note, Invoice, InvoiceLine schemas + rules (blocks-data-gateway-configuration)
- [x] Roles Dispatcher, Technician, Manager (blocks-iam-access-control)

## T01 Sign in, roles and the customers list
- [x] Customers list with search, add, edit (blocks-data-gateway-crud)
- [x] Parts inventory with low stock filter, add, adjust (blocks-data-gateway-crud)

## T02 Customer page with sites, equipment and job history
- [x] Customer page sites and equipment (blocks-data-gateway-crud)
- [x] Customer page job history list (blocks-data-gateway-crud)

## T03 Add and edit a job
- [x] Jobs list with filters and Add job (blocks-data-gateway-crud)
- [x] Job page with Edit and equipment-from-customer (blocks-data-gateway-crud)

## T04 Status moves and the job timeline
- [x] Change status with allowed moves per role (blocks-data-gateway-crud)
- [x] Timeline written on every move (blocks-data-gateway-crud)

## T05 Dispatch board and week calendar
- [x] Dispatch board columns with drag moves (blocks-data-gateway-crud)
- [x] Week calendar per technician with overlap warning (blocks-data-gateway-crud)

## T06 My jobs phone page with hours, parts and notes
- [x] My jobs list and job details with checklist (blocks-data-gateway-crud)
- [x] Log hours, add parts used, add notes (blocks-data-gateway-crud)

## T07 Invoices from done jobs, printable and paid
- [x] Create invoice from a Done job (blocks-data-gateway-crud)
- [x] Invoice list, printable page and paid status (blocks-data-gateway-crud)

## T08 Manager dashboard
- [x] Dashboard figures, charts and date range (blocks-data-gateway-crud)

## T09 Sample data so every screen is alive
- [x] Seed customers, parts, jobs, invoices once (blocks-data-gateway-crud)

## T11 Real names and page names in the app frame (blocks-data-gateway-crud)
- [ ] Sidebar shows real name, initials, role and per-role menu (no skill, plain UI)
- [ ] Highlight the current page and name it in the header (no skill, plain UI)
- [ ] Jobs badge: real open count, none when unknown (blocks-data-gateway-crud)
- [ ] Dashboard not-allowed and load-error with Retry (blocks-data-gateway-crud)

## Final
- [ ] Check and build app
