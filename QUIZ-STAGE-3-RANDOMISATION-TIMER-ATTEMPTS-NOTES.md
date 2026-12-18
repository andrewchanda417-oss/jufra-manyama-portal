# JUFRA Quiz Stage 3 — Randomisation, Timer and Attempt Controls

## Included in this frontend update
- Reads the quiz time limit and shuffle settings when a member starts an attempt.
- Shuffles question order when `shuffle_questions` is enabled.
- Shuffles answer options and matching-item presentation when `shuffle_options` is enabled. Stored option/item IDs remain unchanged for grading.
- Calculates the countdown from the attempt's original `started_at` plus the quiz time limit, so refreshing or resuming does not restart the timer. Uses a server-provided `deadline` when present.
- At zero, automatically submits the attempt. It tries a final save first; if that save fails after timeout, it submits the latest previously saved answers rather than leaving the attempt open.
- Existing `max_attempts`, availability-window and start/resume rules remain enforced by `jufra_start_quiz`.

## Important deployment/security note
This package updates the browser experience. A browser countdown alone cannot securely enforce a deadline against a modified client or disconnected device. Before treating timed quizzes as high-stakes assessments, add/verify a server-side deadline check in `jufra_save_quiz_answers` and `jufra_submit_quiz` using the quiz's `time_limit_minutes` and attempt `started_at`, and ensure a submitted attempt cannot be edited. This package does not alter database functions or RLS policies.

## Validation
Run `node --check app.js` and `unzip -t` after packaging. Test with a member account: a shuffled quiz, a resumed timed attempt, timer expiry, a quiz with no time limit, and max-attempt enforcement.
