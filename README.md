# Advanced Financial Matrix v1.0.6 - expansion repair

Full source project (not a patch).

## Fixed
- Expand icon uses a native 12px borderless triangle with `aria-expanded` and `aria-label`.
- Click handler stops propagation so Design mode row selection does not intercept expansion clicks.
- Expand all / Collapse all buttons operate on the full nested row tree in Design mode.
- Collapsing affects rendering only, not the already-calculated parent totals.
- Existing v1.0.5 column grouping, blank/zero differentiation, basic insertion and formatting are preserved.

## Limitations
- Not a compiled .pbiviz and not validated with your Power BI report.
- The data mapping, nested custom insertion, repeated titles, ratio totals, and formatting persistence still require real Power BI integration testing.
- Does not include Is Cost or Allow Expand flags.
