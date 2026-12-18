# JUFRA Manyama — Attendance Reports & Analytics

## Included
- Added an Attendance Reports navigation page for Minister and Teacher / Formator.
- Daily, weekly, monthly, annual, all-time and custom date-range filters.
- Filters by formation stage and formation session.
- Summary counts for present, absent, excused and late, plus attendance percentage.
- Monthly participation trend and formation-stage comparison bars.
- Follow-up list for members below 75% attendance where at least three records exist in the selected period.
- Detailed filtered attendance register.
- CSV export (opens in Excel) and print / Save as PDF.

## Data and security
- Uses existing `formation_attendance`, `formation_sessions` and `members` tables.
- No SQL migration or schema change is required.
- Reports are exposed in the Minister and Teacher / Formator portal menus only.
- Existing member-only `My Attendance` privacy remains unchanged.
- Attendance percentage is calculated from recorded entries only; members with no attendance row are not counted as pending or absent.
- The report fetches up to 10,000 latest attendance rows per load.

## Deployment
Upload the contents of `jufra-manyama-portal` to the existing Netlify site, replacing the deployed files.
