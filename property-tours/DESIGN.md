# Property tours: one design (Rob, 17 Dec 2026)

Rob: "There's a big design difference between the property tour and when I click into Afterglows or Skyline Rise ... Can you put that all together?"

The hub and every property page use `tours.css` and the Automate Your Office look that the hub already had.

- **Type:** the system sans everywhere (-apple-system, Segoe UI, Arial). Headings 780 weight, tight tracking (-0.05em). No serif.
- **Colours:**
  - ink `#0b1020` for text and the photo stage.
  - white paper, tint `#f4f6fa`, line `#d7dce5`, dim text `#455167`.
  - AYO blue `#194cce` for actions and links on white.
  - sun `#ffd23f` for the chosen thing on a photo (active tab, current photo, buttons on photos), as on the hub's "Explore the stay".
- **Each stay's accent:** Afterglow sandstone `#c98a4b`, Skyline Retreat harbour blue `#2f7fb8`. The accent shows only on the stay's small label (eyebrow) and the thin rule under the header.
- **Chrome:** a white header bar, the same on every page: the AYO logo, "Holiday home tours", the stay switch and the tools.
- **Controls on photos:** dark ink glass pills `#0b1020cc` with white text. The chosen state is sun yellow with ink text.
- **Shape:** pills 40px radius, cards 20px, thumbnails 12px. Hover lifts are 1.03–1.05 scale. Movement is turned off for people who ask for reduced motion.
- **Photos:** only the photos already on the site. Nothing new from third parties.
