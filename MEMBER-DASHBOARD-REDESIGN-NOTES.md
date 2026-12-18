# Member Dashboard visual redesign

- Reworked the authenticated Member Dashboard shell to match the approved green, ivory and gold visual concept: dark Franciscan sidebar, parish identity header, profile area, welcome heading, St. Francis hero, summary tiles, quick-access links and community updates.
- Added responsive layouts for desktop, tablet and mobile.
- Existing member navigation targets and Supabase-backed page renderers are retained. Quick-access tiles route through the existing navigation buttons.
- The overview uses the signed-in member's existing linked membership status and formation stage, plus existing published announcement records. It does not fabricate quiz counts, event dates or performance metrics.
- No database schema, SQL, authentication, permissions or RPC changes.
