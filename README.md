# Advanced Financial Matrix v1.0.3 source preview

This is a full source project. It is NOT a compiled .pbiviz and has NOT been tested in Power BI Desktop.

## New
- Right-click a row title or column header in Design mode, then choose Add before / Add after.
- Enter a title and formula, save through `persistProperties` into designer.steps.
- Restricted numeric formulas: `ROW('TOTAL SALES')`, `COL('Q1')`, `CELL('TOTAL SALES','Q1','LE')`, arithmetic + - * / and parentheses.
- Parent rows sum direct child values. Empty title hierarchy nodes are flattened and their children preserved.
- No Is Cost or Allow Expand flags. Expansion uses row-title triangles.

## Important limitations
- Prototype: matrix data indexing must be validated against actual Power BI data, especially multi-measure and half-year views.
- Formula lookups by title are ambiguous when labels repeat. Full hierarchy IDs are needed before financial production use.
- Custom rows are inserted at the root level; inserting inside nested row groups is not implemented.
- Custom columns are inserted in the flat column sequence, and advanced grouped placement is not implemented.
- Calculated parent ratios are not automatically weighted. Use DAX or future ratio-aware formula support.
- Applied Steps UI, editing/deleting existing steps, conditional formatting and complete Profitbase-like formatting remain future work.
- No direct Power BI Desktop test or successful .pbiviz packaging has been performed.
