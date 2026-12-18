# JUFRA Manyama — Mobile visual refinement

## Design goal
On phones, use the clean, spacious, editorial look of the public Franciscan hero as the visual reference. Avoid stacked bordered panels and cards nested inside other cards.

## Changes
- Flattened portal/page wrappers on mobile so the page uses one continuous forest-green canvas.
- Removed decorative borders, shadows, rounded corners and separate backgrounds from nested content wrappers.
- Changed dashboard stats, quick links, room tiles, directory entries, activity items and other content cards into simple full-width rows with subtle separators.
- Kept the portal navigation as a horizontal scrollable navigation strip, not a separate boxed card.
- Kept the public homepage hero design and all desktop styling intact.
- Preserved forms, fields, tables, chat controls, existing content and application logic.

## Scope and safety
- CSS-only frontend refinement; no JavaScript or Supabase schema/data changes.
- Desktop layout is intentionally unchanged.
- Test on phone widths, especially 360px, 390px and 430px, after deploying.
