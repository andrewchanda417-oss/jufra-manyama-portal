# JUFRA Manyama Attendance Dashboard Update

- Added Attendance to the Minister navigation; Teacher/Formator retains the same Attendance page.
- Minister and Teacher/Formator share the existing formation access guard and attendance management action.
- Reworked the Attendance page into a dashboard with active member count, latest-session present/absent/excused/late totals, attendance rate, pending count, and the latest 12 records.
- Uses the existing `formation_sessions`, `members`, and `formation_attendance` tables only.
- Preserves existing attendance upsert workflow and member attendance history.
- No SQL migration or schema changes are included.
