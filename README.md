# Advanced Financial Matrix v1.0.2 full source

This is a complete replacement source project, not a patch.

## Changes from v1.0.1
- Compact Design toggle replaces the three buttons in normal report view.
- Expand/Collapse all controls appear only in design mode.
- Suppresses unnamed empty leaves and empty generic subtotal placeholders.
- Keeps named business totals such as TOTAL SALES.
- Keeps row-title expand/collapse icons.
- Includes row-style editor and basic matrix value mapping.

## Build
Run `npm install` then `npx pbiviz package` in the project folder.

## Limitations
This is **not** a packaged .pbiviz. It is not tested with your Power BI data. Calculated rows/columns, Applied Steps and full Profitbase-like editing are not implemented. The matrix mapping remains a prototype and requires comparison against native Power BI Matrix, especially subtotals and multi-measure layouts. No Allow Expand or Is Cost flags are implemented.
