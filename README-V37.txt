MODERN CLIMATE V37 — COMPLETE SITE

Open index.html via VS Code Live Server or a local HTTP server.
This ZIP is complete: it replaces V36; no patch stacking needed.

Focused fixes:
1. Capability tabs: only the selected Brand / Media & Demand / Technology card is visible.
2. Manifesto/footer Modern Climate GIF: starts from the static Helvetica image and plays
   when the wordmark is in full view, then resets offscreen. The source typo pointing
   the manifesto to a static PNG instead of its GIF is corrected.
3. 3D MC/anvil: removes the ghost-like fallback crossfade. The original GLB geometry is
   preserved. The fallback SVG is only for cases where the GLB renderer is not ready.
4. Hidden footer: increases/recenters the 515 building, reduces the anvil's relative
   size, positions its impact to the building street, and adds denser hairline grid.
5. Original homepage, case studies, media and custom word editor remain packaged.

The site's complete WebGL scroll path must still be checked in the browser.
Neither the original GLB file nor the supplied building bitmap has been replaced.
