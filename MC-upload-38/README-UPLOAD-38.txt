MODERN CLIMATE — UPLOAD 38
==========================

WHAT IS CHANGED
- MC Supply opens at the COMPLETED, high-detail Meshy anvil when the popup is shown.
  Scrolling UP goes back through the low-detail side form and original MC emblem.
  Scrolling DOWN reverses that journey and continues to the merch items.
- No more transparent crossfade between overlapping anvils. The low and high
  models now have a single neutral, texture-free material family, and a reversible
  left-to-right silhouette replacement at the matched side-view angle.
- The main footer's scrolling MC emblem -> anvil uses the exact same high-detail
  Meshy model after the original side-profile transition, and reverses on scroll.
- The black-mode sky-reveal circles now range from pinpricks to LARGE openings,
  with organic positions and some partially off the frame. Overlap with text is
  delayed until about the last third of the section, when the text has been read.
- Circle masking uses a single crisp vector clip path instead of layered CSS
  gradient masks, reducing flickering and jagged edges.
- The Drop-page uppercase display headlines from upload 37 are retained.
- Script asset versions are bumped to 38 so browsers request the new code.

UPLOAD TO YOUR EXISTING GITHUB REPOSITORY
1) Extract THIS ZIP. Do not upload the ZIP file itself.
2) At https://github.com/hhughes27/TEST-SITE-2/upload/main
   drag the CONTENTS of the extracted upload folder, keeping the paths intact.
3) Check that the upload shows root-level index.html, mc-deck.js, etc., plus
   mc-supply/index.html and assets/3d/mc-anvil-high-detail.glb. Do NOT nest all
   the files inside an extra MC-upload-38 directory.
4) Commit changes. Wait for Vercel to show a new successful deployment, then
   refresh the site (hard refresh if your browser kept a cached old version).

IMPORTANT
- This is based on your uploaded TEST-SITE-2 2.zip plus your upload-37
  Supply-page code. If the repository has changed since those versions, please
  check GitHub's file comparison before committing to avoid overwriting newer
  edits to index.html or scripts.
- JavaScript syntax checks passed. Projected model proportions were compared.
- Browser navigation to the full local website was blocked in this environment,
  so the complete scroll animation has NOT been visually verified in a live site.
- This is a same-silhouette spatial replacement, NOT a topologically exact
  vertex-for-vertex morph between the two unrelated GLB meshes. The original
  logo->low anvil geometry transformation is preserved.

REPLACEMENT / NEW FILES
index.html
mc-deck.css
mc-deck.js
mc-enhancements.js
falling-logo-3d.js
mc-supply/index.html
mc-supply/styles.css
mc-supply/app.js
assets/3d/mc-anvil-handoff.js            (NEW)
assets/3d/mc-anvil-high-detail.glb       (same Meshy GLB from upload 37)
