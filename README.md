# Advanced Financial Matrix v1.0.1 (data mapping repair)

This release focuses on correcting the source matrix values and repeated measure columns shown in the user screenshot. The matrix mapper supports two common Power BI matrix shapes: measure leaves within the column hierarchy, and measures stored as multiple values per column group. It also respects `valueSourceIndex` when available.

## Test requirements
1. Compare each LE, VPE, VP, VPY, VPY% value with Power BI native Matrix at the same filters.
2. Check multiple quarters, half-years, and multiple hierarchy levels.
3. Check subtotals and row grand totals.
4. Check duplicate account names under different parents.
5. Check blank values and zero values separately.

## Known limitations
- The source code is not a finished or validated .pbiviz. Power BI Desktop validation is required.
- The mapper uses a fallback heuristic for ambiguous matrix shapes; verify values before financial use.
- Calculated rows/columns have intentionally been disabled until source values are verified.
- The visual editor is basic, and multi-level header styling is not yet production-ready.
- For repeated account names and totals, a future version must use full hierarchy identities rather than titles.

## Build
`npm install && npx pbiviz package`
