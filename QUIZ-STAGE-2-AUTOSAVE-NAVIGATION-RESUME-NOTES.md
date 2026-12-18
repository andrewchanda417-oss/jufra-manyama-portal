# JUFRA Manyama Quiz Stage 2

## Included
- Immediate autosave through the existing `jufra_save_quiz_answers` RPC whenever a member changes an answer; text answers save on each input event.
- Serialized save requests to prevent older answers from overwriting newer edits.
- Visible save status, with retry on the next edit after a failed request.
- One-question-at-a-time layout, Previous/Next controls, and a numbered question navigator.
- Answered-question indicators and completion progress.
- Resume support using the existing `jufra_start_quiz` behaviour (which resumes an in-progress attempt), plus restoration of saved single-choice, multiple-choice and text responses from the existing response tables.
- Final submit waits for queued autosaves and performs a final save before calling `jufra_submit_quiz`.

## Database requirements
No schema migration is included. The frontend uses the existing RPCs and tables:
- `jufra_start_quiz`
- `jufra_get_quiz_questions`
- `jufra_save_quiz_answers`
- `jufra_submit_quiz`
- `formation_quiz_responses`
- `formation_quiz_response_options`

The signed-in member must be allowed by existing RLS policies to read only their own attempt responses and selected response options. If those SELECT queries are denied, the quiz still opens and autosaves, but previously saved selections cannot be prefilled; a warning is logged in the browser console.

## Verification
`node --check app.js` and ZIP integrity checks pass. This package has not been deployed or tested against the live Supabase project. Test with a member account before publishing it to the live site.
