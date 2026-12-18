# JUFRA Quiz Bulk Import

The quiz builder now accepts `.csv`, `.xlsx`, and `.xls` files. The first worksheet is read for Excel workbooks. Download the template from the quiz builder before preparing an import.

## Template columns
- `question_text` (required)
- `question_type`: `multiple_choice`, `multiple_answer`, `true_false`, `fill_blank`, `short_answer`, `matching`, or `picture_based`
- `points`
- `option_a`, `option_b`, `option_c`, `option_d`
- `correct_answers`: option letters (`A|C`), option numbers, or exact option text; multiple answers can be separated by `|`
- `accepted_answers`: accepted fill-blank answers separated by `|`
- `marking_guide`: guide for manually marked short answers
- `matching_pairs`: at least two `left:right` pairs separated by semicolons
- `image_storage_path`, `image_caption`: optional picture-based question metadata

Imported questions are added to the existing visual editor. Review every imported question and answer key before using **Save quiz**. This is a frontend-only update; no Supabase migration is required.
