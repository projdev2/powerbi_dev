# Financial Pivot Matrix v0.3 developer preview

This is the source project for a Power BI custom visual. It is not a certified or production-validated visual.

## Build
- Node.js 18+, npm.
- `npm install`
- `npx pbiviz package`
- Import the generated `dist/*.pbiviz` in Power BI Desktop.

## Fields
- Rows: account hierarchy, up to 8 fields.
- Columns: date/period hierarchy, up to 6 fields.
- Values: 1-20 numeric measures.

## Formatting
- General: font size, row height, grid, negative red.
- Header: background and text colors.
- Style rules: JSON rules, evaluated using formula engine.
- Calculated rows: JSON definitions with title, formula and format.
- Calculated columns: JSON definitions with title, formula and format.

See FORMULA_GUIDE.md for the complete grammar and examples.

## Limitations and validation
- Not validated in Power BI Desktop; formatting-pane compatibility may need adjustments.
- Row/column lookup by title assumes uniqueness. Repeated labels overwrite previous lookup entries.
- Matrix values are read from retrieved cells; actual Power BI column indexing, totals and subtotals require integration tests.
- No host selection interactions, field reorder controls, persistent in-visual editor, or full nested-header merging yet.
- Virtual rows/columns are local to the visual and cannot be used by DAX in other visuals.
- Large matrices may be truncated by Power BI's data reduction. Do not rely on SUMROWS/SUMCOLS as financial reconciliation totals without validation.
