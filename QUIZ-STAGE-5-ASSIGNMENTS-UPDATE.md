# JUFRA Quiz Stage 5 — Assignment targeting

This additive update introduces secure quiz audience targeting while preserving the existing quiz builder and quiz/attempt records.

## Audience options
- All active members
- One or more formation stages
- One or more individual active members
- Any combination of the above

The member quiz list now asks the secure `jufra_get_member_assigned_quiz_ids()` function which published quizzes the signed-in active member may access. Quizzes created before this migration and without assignment rows retain the previous formation-stage visibility rule.

## Deployment order
1. In Supabase SQL Editor, run `supabase/JUFRA-Quiz-Stage-5-Assignments-Migration.sql`.
2. Confirm `Success. No rows returned` (or successful completion).
3. Deploy the contents of this ZIP's `jufra-manyama-portal` folder to Netlify, ensuring `index.html` is at the publish root.

The secure assignment RPC permits only Minister, Vice Chairperson and Teacher/Formator. Assignment rows are not directly readable or writable by browser clients; the member list and assignment writes use SECURITY DEFINER functions.
