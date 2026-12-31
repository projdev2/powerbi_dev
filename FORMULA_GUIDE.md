# Financial Pivot Matrix: formula specification v1

## Two engines
1. **Calculation formulas**: compute virtual row/column values, without changing the Power BI semantic model. They execute on the already-retrieved matrix, **not in DAX**.
2. **Style formulas**: return a Boolean expression used to select a style rule.

## Grammar (case-insensitive identifiers/functions)
```
expression := OR / AND / comparison / additive / multiplicative / unary / primary
OR := AND ((OR | ||) AND)*
AND := comparison ((AND | &&) comparison)*
comparison := additive ((== | != | < | > | <= | >=) additive)*
additive := multiplicative ((+ | -) multiplicative)*
multiplicative := unary ((* | / | %) unary)*
unary := (- | + | ! | NOT) unary | primary
primary := number | quoted-string | TRUE | FALSE | BLANK | variable
         | function-name '(' [expression (',' expression)*] ')' | '(' expression ')'
```
- Strings: `'GROSS MARGIN'` or `"Q2"`; names are case-insensitive in lookups.
- `+` means numeric addition, not text concatenation. Missing numerical references are treated as 0 in arithmetic. Division by zero returns BLANK (`null`).
- `IF` arguments are evaluated before function invocation; do not use it to suppress an invalid formula branch.
- Logical operators are eager. Do not rely on short-circuit evaluation.
- Rule evaluation uses the same calculation expression engine for new rules; legacy v0.2 rules remain separately supported.

## Variables
| Variable | Meaning |
|---|---|
| `rowTitle` | current visible row label |
| `colTitle` | current visible column group label, e.g. `Q1` |
| `measureTitle` | current measure label, e.g. `LE` |
| `rowPath` | row hierarchy path |
| `colPath` | column hierarchy path |
| `value` | current numeric cell |

## Functions
- `IF(condition, yes, no)`
- `AND(x,...)`, `OR(x,...)`, `NOT(x)`
- `ABS(x)`, `ROUND(x, digits)`, `MIN(x,...)`, `MAX(x,...)`, `DIVIDE(numerator, denominator, alternate)`, `COALESCE(x,...)`
- `CONTAINS(text, part)`, `STARTSWITH(text, part)`, `ENDSWITH(text, part)`
- `ROW(rowTitle [, measureTitle])`: value from named row at current column and measure.
- `COL(colTitle [, measureTitle])`: value from named column at current row and measure.
- `CELL(rowTitle, colTitle [, measureTitle])`: value at explicit row, column and measure.
- `SUMROWS(rowTitleSubstring [, measureTitle])`: sum matching source rows at current column.
- `SUMCOLS(colTitleSubstring [, measureTitle])`: sum matching source columns at current row.

## Calculation examples
```
ROW('TOTAL SALES') + ROW('TOTAL COST')
DIVIDE(ROW('GROSS MARGIN AT STD'), ROW('TOTAL SALES'), BLANK)
IF(CONTAINS(rowTitle, 'MARGIN'), value * 100, value)
CELL('TOTAL SALES','Q1','LE') - CELL('TOTAL SALES','Q2','LE')
SUMROWS('FREIGHT','LE')
DIVIDE(COL('Q2','LE') - COL('Q1','LE'), ABS(COL('Q1','LE')), 0)
```

## Calculated rows JSON
```
[
  {"title":"CALC GROSS MARGIN", "formula":"ROW('TOTAL SALES') + ROW('TOTAL COST')", "format":"number"},
  {"title":"CALC GM%", "formula":"DIVIDE(ROW('CALC GROSS MARGIN'), ROW('TOTAL SALES'), BLANK)", "format":"percent"}
]
```
The virtual row appears after source rows. Calculated rows are evaluated in listed order, allowing reference to earlier calculated rows. Circular references are not supported.

## Calculated columns JSON
```
[
 {"title":"Q2-Q1", "formula":"COL('Q2') - COL('Q1')", "format":"number"},
 {"title":"Q2 vs Q1 %", "formula":"DIVIDE(COL('Q2') - COL('Q1'), ABS(COL('Q1')), BLANK)", "format":"percent"}
]
```
Calculated columns are evaluated in listed order; a column name may not collide with an existing group name.

## Style rule JSON (new formula syntax)
```
[
 {"target":"row","when":"CONTAINS(rowTitle,'GROSS MARGIN')","background":"#e8e8e8","color":"#934c4c","bold":true},
 {"target":"column","when":"colTitle == 'Q2'","background":"#dce8fb"},
 {"target":"cell","when":"rowTitle == 'Material Var' AND colTitle == 'Q3'","background":"#fde6e9","italic":true},
 {"target":"cell","when":"value < 0 AND measureTitle == 'VPY%'","color":"#c21f30"}
]
```
Style rules are evaluated in listed order. Later matching rules override earlier matching style properties. For rows, `value` is BLANK; for columns, `rowTitle` is empty.

## Important semantic constraints
- Calculations run on values delivered to the visual by Power BI, not the entire dataset. Truncation/data reduction can affect `SUMROWS` and `SUMCOLS`.
- Labels must be unique at the lookup level. Duplicate row/column labels are ambiguous; prefer unique titles or an explicit hierarchy path in a future version.
- DAX filter context is controlled by Power BI. Virtual calculated rows/columns are display-only and cannot create relationships or become fields in other visuals.
- Percentage formatting assumes formulas return ratios, e.g. `0.234` renders as `23.4%`.
- Current release is a developer preview; validate financial totals, especially subtotals and repeated names, before production use.
