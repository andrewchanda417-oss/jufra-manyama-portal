# JUFRA Manyama Member Attendance History Update

## Included
- Rebuilt the member-only My Attendance page as a private attendance history dashboard.
- Summary cards show recorded sessions, Present, Absent, Excused, Late and attendance rate.
- Attendance rate counts Present + Late against all recorded attendance rows.
- Monthly attendance performance bars show attended sessions against recorded sessions.
- History table includes session, date, attendance status, venue and remarks.
- Month and meeting/session filters work without another database request.
- Responsive layout for desktop and mobile.

## Privacy and data
- The page continues to resolve the signed-in member through the active `members.profile_id` link.
- Attendance is queried only for that linked member ID; no other member records are requested or displayed.
- Uses existing `formation_attendance` and `formation_sessions` tables. No SQL migration or database changes are required.
- Existing attendance records are not modified.

## Deployment
Upload the contents of `jufra-manyama-portal` to the existing Netlify site. No Supabase SQL changes are required.
