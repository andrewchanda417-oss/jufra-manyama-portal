# JUFRA Manyama Attendance Register Update

## Included
- Replaces single-member attendance entry with a session-based multi-member register.
- Loads existing attendance marks when a session is selected, so leaders can review and correct records.
- Shows active members with membership number and formation stage.
- Supports Present, Absent, Excused, Late and Pending states.
- Includes member/stage search, Mark all present, Clear marks and optional remarks.
- Saves marked members in one batch using the existing unique session/member conflict key, preventing duplicate attendance rows for the same member and session.
- Keeps the existing attendance tables, member history, authentication and role checks; no SQL migration is required.

## Access
- Minister and Teacher/Formator can manage attendance through the existing formation attendance role guard.
- Members continue to see only their own attendance history.

## Deployment
Upload the contents of `jufra-manyama-portal` to the existing Netlify site. No Supabase SQL changes are required.
