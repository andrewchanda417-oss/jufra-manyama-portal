# JUFRA Quiz Stage 4 — Results, Explanations and Manual Marking

## What changed
- Members see a provisional score and percentage immediately when quiz results are enabled.
- Attempts with short-answer or manually marked picture questions remain provisional until all manual answers are marked.
- The final score, percentage and pass/fail status appear after marking.
- The My Results page lists released attempts and displays answer review only when the quiz allows it and the attempt is fully graded.
- Teachers and Ministers see member responses, selected answers, matching responses, marking guides, pending manual marks and feedback controls.
- Existing autosave, question navigation, resume, shuffle, timer and attempt controls are retained.

## Installation order
1. Back up the current website and Supabase project.
2. Run the complete `JUFRA-Quiz-Stage-4-Results-Migration.sql` in Supabase SQL Editor.
3. Confirm the migration succeeds before deploying the website.
4. Deploy the contents of `jufra-manyama-portal` to Netlify.
5. Test with a sample quiz that includes an automatically marked question and a short-answer question.

## Important
The SQL migration has not been run against the live Supabase project, and the website has not been deployed or live-tested.
