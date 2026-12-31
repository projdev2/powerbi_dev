# Advanced Financial Matrix 1.0.7 - reconstructed source preview
This is a NEW source scaffold, not a compiled pbiviz and not a patch of v1.0.6. The earlier ZIP was not available in this environment.

Implemented: independent dimension/custom row types, explicit spacer rows, empty dimension title flattening, parent aggregation, compact expand toggles, scroll container with preserved scroll position, floating insertion editor, and basic formula evaluation.

IMPORTANT LIMITATIONS: Column value mapping is provisional and needs validation with actual Power BI DataViewMatrix payload. AddColumn steps are recorded but NOT rendered. Formula parser supports only ROW('name') +/- ROW('name'), not percentages or duplicate names. Insertion is after a selected row; additional nesting and format menus are not implemented. Persistence needs host verification. Do not use for financial production.

Install dependencies using npm install, then npm run build and npm run package on a machine with network and Power BI visuals tools. No .pbiviz is claimed.
