MODERN CLIMATE — V32 / MOMENTUM WORK SYSTEM
=========================================
BASED ON V31. The original homepage sections, wordmark animation, footer and scroll interactions are preserved.

WORK UPDATE
- Work overview headline: THE WORK MOVES. SO DO THE NUMBERS.
- Archive filter (List and Grid): All work / Sliders / Movers / Leaders.
- Case classification and copy sourced from "final web cases.pdf" (16 unique client cases).
- Utepils uses MOVER, following explicit preference in the PDF (which contains an earlier duplicate Slider draft).
- Best & Flanagan assigned LEADER from the surrounding Leaders heading; PDF lacks an individual category line.
- All 16 case studies have locally linked editorial pages with the supplied copy. Archive List, Grid, and generated Globe navigate to those pages. Cases without approved imagery use neutral typographic cards, not fabricated campaign artwork.
- Family Dollar uses existing campaign assets. Mosaic Biosciences includes a portfolio navigation panel; MicroEssentials is a related sibling project, not a Biosciences subbrand.

CONTENT SECTIONS
- About, How We Work and People are HIDDEN DIALOG SECTIONS inside index.html, accessible from the existing globe nav, NOT additional scroll sections or independent landing pages.
- Work and Capabilities remain in the current homepage scroll.
- Contact nav opens the in-site inquiry overlay; all inquiry CTA buttons can open the same overlay, including discipline CTAs.
- The homepage's current non-Work copy was not replaced; the only additional site-wide document in this session contained final Work copy.
- The previous V31 standalone pages/ directory is intentionally absent from V32; no navigation links to those pages remain.

CONTACT FORM / DELIVERY
- Form has required name, email, message; optional organization and inquiry type; spam honeypot; keyboard-accessible modal.
- On NETLIFY deployment, Netlify Forms detects data-netlify="true" on index.html and accepts form-encoded POST requests via the in-site AJAX flow. ENABLE Netlify Forms in your site settings, redeploy the site, then test delivery in your Netlify account dashboard. Consider configuring email notifications in Netlify.
- Live Server/file:// has NO submission backend: it shows a clear preview-only error, never false success.
- If hosting anywhere other than Netlify, configure a server-side forms endpoint before publishing; a static HTML site cannot deliver email by itself.

INSTALL
- Copy the entire MC-Website-V32 folder into your working website, replacing matching files and preserving any other existing assets.
- Run via VS Code Live Server or any local HTTP server, not file://.
- TEST: click globe menu > About (stays inside site), then Work > view all > List/Grid filters and Globe case links, then Let’s talk > contact form.
- No local font files from the source archive were included.

PACKAGE: Includes existing original site imagery, 3D dependencies, hero video, and MC Supply page assets so key content does not break after a merge. Does NOT redistribute local font files; keep your existing licensed fonts in the working site.

CASE PAGE CONTACT CTA: Every case study also opens the in-site form overlay directly, without returning to the homepage.
