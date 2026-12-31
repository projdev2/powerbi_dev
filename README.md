# Advanced Financial Matrix v1.0 prototype
Power BI matrix visual with nested column header rows, expandable row hierarchy, basic formatting pane, in-visual edit mode (right-click row or cell), and JSON-based calculated rows/columns.

## Formula examples
Calculated Rows JSON: `[{"title":"GROSS MARGIN","formula":"ROW('TOTAL SALES') + ROW('TOTAL COST')"}]`
Calculated Columns JSON: `[{"title":"Q2-Q1","formula":"COL('Q2') - COL('Q1')"}]`
Supported arithmetic: `+ - * /`, parentheses and `ROW('name')`, `COL('name')`, `CELL('row','column','measure')`.

## Important limitations
Developer prototype. Formula parser is intentionally restricted, and row/column title lookups require unique labels. Financial totals, matrix indexing, formatting model compatibility, and context-menu persistence require Power BI Desktop validation. The project is not a clone of Profitbase and does not implement all Profitbase capabilities.
