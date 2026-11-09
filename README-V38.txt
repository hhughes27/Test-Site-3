MODERN CLIMATE - V38 / USER-AUTHORED WORD ENDPOINTS

This is a COMPLETE website package based on V37. Open index.html through VS Code Live Server.

Changed ONLY the final type shape in the existing organic transitions:
  - 'work' in the Work preview headline and archive/List/Globe/Grid header
  - 'air' in 'Let's clear the air.' (Helvetica period remains unchanged)

The V35 Work and V21 Air organic/blur ink timing, visibility behavior and existing rest of site remain intact.
The exact saved states are copied to mc-configured-words-v38.json.
The user's original, editable configured exports are preserved in tools/:
   Modern-Climate-work-configured.html
   Modern-Climate-air-configured.html

Endpoints use SVG <text> and the original Adobe Web Project CSS already linked by this site:
  https://use.typekit.net/uts1rvt.css
Internet access to Adobe Fonts and an active license are required to render those fonts correctly.
No font binaries are included, downloaded, or redistributed.

Implementation:
  - mc-word-endpoints-v38.css and mc-word-endpoints-v38.js
  - Existing base Helvetica width anchors each word; SVG geometry is scaled uniformly
  - SVG is aligned to source text alphabetic baseline, not its font bounding box
  - CSS opacity is still driven by the existing transition scripts

QA: JavaScript syntax checked and SVG alignment verified in an isolated Chromium view.
The full live website and 3D scroll sequence could not be tested in Chromium because
local localhost navigation is blocked in this environment.
