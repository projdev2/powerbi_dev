# Advanced Financial Matrix v1.0.8 integrated source
Reconstructed complete source project combining field roles, matrix adapter, row expansion, insert-row editor, scroll layout and custom spacer distinction.

Build: npm install; npm run build; npm run package.

Not validated in Power BI Desktop. Important limitations: column insertion records steps but does not render a computed column; measure mapping for Power BI subtotal nodes requires real payload validation; custom formula only supports ROW('name') addition/subtraction and is ambiguous for duplicate titles; parent percentages must use custom formulas; advanced format menus and Applied Steps editor not implemented. Do not use for production finance.
