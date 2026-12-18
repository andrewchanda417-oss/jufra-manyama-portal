# JUFRA Quiz Management Update

This update builds on the existing JUFRA quiz engine and preserves the existing quiz tables, secure quiz RPC workflows, member quiz taking, autosave/resume, timed attempts, question/option randomisation, manual marking, and result review.

## Included in this package
- Quiz Management access for Minister, Vice Chairperson, and Teacher/Formator (Secretary is excluded).
- Vice Chairperson is included in the secure Stage 4 teacher-results/marking RPC role check.
- Quiz result exports to CSV, including member, attempt, status, score, question response, marks, and feedback.
- Existing member-facing quiz access and result privacy are preserved.

## Deployment
1. In Supabase SQL Editor, run `supabase/JUFRA-Quiz-Stage-4-Results-Migration.sql` from this package. This reapplies the Stage 4 result/marking functions with Vice Chairperson access added.
2. Extract this ZIP.
3. Upload the **contents** of `jufra-manyama-portal` to Netlify manual deploy, ensuring `index.html` is at the publish root.

## Important scope note
This is the first implementation pass for the agreed Quiz Management design. It integrates the confirmed management roles and reporting export with the existing quiz engine. Some newly discussed configuration items (group/individual assignment, practice/examination/competition modes, question bank and bulk spreadsheet import, full scheduling/reopening controls, media uploads, negative marking, activity monitoring, and richer comparative reports) still require additional schema/RPC work before they can be represented as fully operational controls. They are not falsely presented as active in this update.

## Validation
- `node --check app.js` passed.
- ZIP integrity check passed.
- No live Supabase runtime or Netlify deployment test has been performed.
