# Blocks usage: FixFlow

This app is one Blocks project behind hosted sign-in. The plan's "Built with" lines are kept below; each
feature's Blocks work is worked out from what it does.

## DB-01 Manager dashboard (CHANGED)
- **Blocks work**: sign-in (hosted, shows dashboard to staff); roles (technician blocked, dispatcher misses technician chart); records read from Job and Invoice to work out figures and charts.
- **The plan left out**: nothing new. The error state (Retry) is plain UI over the existing records read.
- **Skills**: `blocks-data-gateway-crud` (read jobs and invoices), `blocks-iam-access-control` (role gating).

## AC-03 The app frame shows who is signed in (NEW)
- **Blocks work**: sign-in (signed-in person's name, initials, role); roles (which menu items each person sees); records (count of open jobs for the Jobs badge).
- **The plan left out**: nothing new. All data comes from `iam.me()` and the Job records already read.
- **Skills**: `blocks-data-gateway-crud` (open job count).
