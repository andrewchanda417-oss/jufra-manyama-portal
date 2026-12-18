# Mobile Member Sign-out Update

- Adds a clearly visible **Sign out** action as the final item in the Member Portal mobile navigation drawer.
- Connects the mobile action to the existing Supabase local-session sign-out flow.
- Keeps the existing desktop Sign out button.
- If sign-out fails, both controls are restored and the user remains signed in.
- No database migration or Supabase SQL is required.

## Deployment
Upload the contents of `jufra-manyama-portal/` to the existing Netlify site using the usual manual deploy workflow.
