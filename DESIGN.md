---
name: If I Were a Tree
description: Your lifetime pulled as a shin-hanga night print; the scene is the print, the UI is its cartouche, colophon and seal.
colors:
  night: "#0b1328"
  indigo: "#1c3561"
  paper: "#f1e7c8"
  paper-hi: "#f8f0d8"
  paper-lo: "#e2d3ab"
  ink: "#141414"
  ink-soft: "rgba(20, 20, 20, 0.62)"
  seal: "#c2412d"
  seal-hi: "#d24b35"
  seal-ink: "#f8ecd8"
  on-night: "#f1e7c8"
  on-night-soft: "rgba(241, 231, 200, 0.78)"
  rule: "rgba(241, 231, 200, 0.22)"
  bokashi-low: "#5d7fa8"
  horizon-haze: "#6f8fb4"
  deep-water: "#13254a"
  hill-far: "#4b6890"
  hill-mid: "#2c4670"
  hill-near: "#182a4a"
  bank-green: "#1d3330"
  lantern: "#ffd89a"
typography:
  display:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "clamp(110px, 15vw, 200px)"
    fontWeight: 800
    lineHeight: 0.85
    fontFeature: "tnum"
  headline:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "clamp(32px, 3vw, 44px)"
    fontWeight: 800
    lineHeight: 1.12
  lede:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "clamp(30px, 3.4vw, 46px)"
    fontWeight: 600
    lineHeight: 1.18
  title:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.06em"
  stat:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.35
  button:
    fontFamily: "\"Shippori Mincho\", \"Hiragino Mincho ProN\", serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.04em"
  body:
    fontFamily: "\"Zen Kaku Gothic New\", system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "\"Zen Kaku Gothic New\", system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    letterSpacing: "0.04em"
rounded:
  slip: "2px"
  seal-btn: "3px"
  seal: "6px"
spacing:
  frame: "12px"
  frame-mobile: "7px"
  xs: "8px"
  sm: "10px"
  md: "18px"
  lg: "24px"
  xl: "48px"
components:
  button-seal:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.seal-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.seal-btn}"
    padding: "14px 22px"
    height: "48px"
  button-seal-hover:
    backgroundColor: "{colors.seal-hi}"
  button-slip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "13px 18px"
    height: "48px"
  button-slip-hover:
    backgroundColor: "{colors.paper-hi}"
  button-text:
    textColor: "{colors.on-night-soft}"
    typography: "{typography.label}"
    padding: "10px 6px"
    height: "44px"
  input-date:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "11px 14px"
    height: "48px"
  proof-card:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "6px 6px 8px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "24px 26px 26px"
  cartouche:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "16px 12px"
  toast:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "10px 18px"
  seal-stamp:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.seal-ink}"
    rounded: "{rounded.seal}"
    size: "96px"
---

# Design System: If I Were a Tree

## Overview

**Creative North Star: "The Moonlit Woodblock"**

The whole viewport is a shin-hanga night print: a graded indigo bokashi sky, a cream moon, layered hill silhouettes thinning into horizon haze, striped water carrying a moon road, and flat toon-shaded trees outlined in sumi ink. Everything a visitor touches belongs to the print's paratext rather than to an app: the title is a vertical paper cartouche, the results are a colophon set straight onto the night, choices are paper slips with ink borders, and the single most important action is a vermilion seal. A 12px paper margin and a washi-fibre grain sit above everything, so the screen always reads as a sheet of printed paper.

Density is low and cinematic. The scene owns the frame; UI clusters in the lower left (lede, colophon) and the top right (cartouche), leaving the tree and the moon unobstructed. Paper surfaces appear only where the visitor must read closely or choose (the proof sheet, the rings card, toasts), and they always carry an ink key-block border. Motion borrows from printmaking: a baren wipe uncovers the final print and the seal stamps down with the birth date.

The build refuses the default WebGL toy: no glass panels, no sans KPI tiles, no auto-orbiting camera, and no faceted low-poly leaf blobs (the last is a product commitment).

**Key Characteristics:**
- Full-bleed 3D scene inside a fixed paper margin with washi grain over the whole viewport.
- Two materials only: night (the print) and paper (the slips), joined by sumi ink lines.
- One vermilion accent, reserved for the seal: primary action, the date stamp, slider thumb, focus ring.
- Mincho serif for everything the print "says"; Gothic sans only for small working labels.
- Toon shading on a 3-step ramp with back-face ink hulls; no smooth PBR surfaces.

## Colors

Indigo night and cream paper, held together by near-black sumi ink, with a single vermilion seal.

### Primary
- **Vermilion Seal** (seal): the one primary action per screen ("Plant", "Share print", "Save rings"), the reveal date stamp, the fast-forward thumb, the focus ring, text selection and caret, and the bold number inside milestone toasts. Hover lifts to **Bright Seal** (seal-hi). Text on it is **Seal Cream** (seal-ink).

### Secondary
- **Washi Cream** (paper): every paper surface (frame margin, cartouche, slips, proof sheet, date field, toasts, rings card, poster margin) and also the moon, the moon road on the water, and primary text on night (on-night carries the same value).
- **Bright Washi** (paper-hi): proof cards on the sheet and slip-button hover.
- **Aged Washi** (paper-lo): the secondary cartouche slip (species and age), a step darker so it reads as a second sheet.

### Tertiary (the print's own inks, used in the scene and share canvases)
- **Bokashi Low** (bokashi-low) and **Horizon Haze** (horizon-haze): the light end of the sky gradation, the water's far haze, and the scene fog colour.
- **Deep Water** (deep-water): the darkest water stripe and proof-thumbnail ground.
- **Far / Mid / Near Hill** (hill-far, hill-mid, hill-near): three silhouette rings, lightest farthest, so depth reads as atmospheric fade.
- **Bank Green** (bank-green): the toon-shaded riverbank the tree stands on.
- **Lantern Amber** (lantern): the "you" figure's lamp and the glowing seed; the only warm light in the scene.
- Species leaf, bloom and autumn colours live per tree in `src/trees.ts`; they are data, not system tokens.

### Neutral
- **Night Indigo** (night): page background, theme colour, top of the bokashi sky.
- **Indigo** (indigo): the sky's middle band and scene background colour.
- **Sumi Ink** (ink): all borders on paper, text on paper, tree and figure outlines, proof silhouettes.
- **Faded Ink** (ink-soft): secondary text on paper (sheet subline, proof metadata).
- **Moon Text Soft** (on-night-soft): secondary text on night (labels, fine print, quiet links).
- **Night Rule** (rule): hairline dividers between colophon stat lines.

### Named Rules
**The One Seal Rule.** Vermilion appears once as an action per cluster. Every other button is a paper slip or underlined text. If two vermilion buttons sit together, one of them is wrong.

**The Two Materials Rule.** A surface is either night (the print) or paper (a slip laid on it). There is no third material: no translucent glass, no grey card, no tinted panel.

## Typography

**Display Font:** Shippori Mincho (with Hiragino Mincho ProN, serif)
**Body Font:** Zen Kaku Gothic New (with system-ui, sans-serif)

**Character:** A Japanese mincho carries the voice of the print: headlines, the counter, buttons, stat lines, toasts and the seal. The gothic is the printer's working hand, kept small and quiet for labels, fine print and metadata.

### Hierarchy
- **Display** (800, clamp(110px, 15vw, 200px), 0.85, tabular numerals): the growing age counter only.
- **Lede** (600, clamp(30px, 3.4vw, 46px), 1.18, balanced): the single intro question on night.
- **Headline** (800, clamp(32px, 3vw, 44px), 1.12): the reveal sentence in the colophon; 32px on the proof sheet; 26px under 760px.
- **Title** (800, 25px, 1, 0.06em, vertical-rl): the cartouche. The sub-cartouche is 600 15px/1.1, 0.05em.
- **Stat** (500, 17px, 1.35): colophon lines; the leading figure is 800 26px tabular in full moon-cream.
- **Button** (600, 17px, 1, 0.04em): seal and slip buttons (slip at 16px). Toasts use 600 17px.
- **Body** (400, 16px, 1.55): base text; the fact line uses the mincho at 500 16px/1.5, max 44ch.
- **Label** (500, 14px, 0.04em): form labels and text buttons; fine print 13px (max 46ch); sky line 12px; proof metadata 11.5px.

### Named Rules
**The Print Speaks Mincho Rule.** Anything the visitor should feel is set in Shippori Mincho. The gothic never sets a headline, a number that matters, or a button.

**The Tabular Count Rule.** Every changing or comparable number (age, height, year, alive duration, seal date) uses tabular numerals.

## Layout

A fixed full-viewport canvas sits under a fixed paper frame (12px, 7px under 760px) with an inner ink hairline and a soft inner vignette. Screens are fixed overlays that crossfade (0.8s) over the same scene; nothing scrolls at page level.

Anchors are fixed: the cartouche hangs at frame + 24px from the top right; the intro and colophon anchor lower left at frame + 44-48px; the counter centres vertically on the left; toasts centre near the bottom; the seal sits lower right at frame + 36px. Text on night is protected by a large radial darkening behind the lower-left cluster, not by a panel.

The proof sheet is a centred paper slip up to 1040px wide with a 5-column grid (3 columns under 900px). Spacing rhythm: 8 and 10px between related controls, 18px between groups, 24px panel padding, 48px from the frame on desktop.

Under 760px the cartouche shrinks and drops its sub-slip, the sheet becomes a bottom sheet (max 70% height) with a scrolling proof grid, the colophon becomes a bottom-fading night gradient (max 54% height) with actions first, "Save print" hides (share covers it), and the seal shrinks to 62px above the colophon.

## Elevation & Depth

Depth lives in the print, not in the UI. In the scene it comes from atmospheric perspective: three hill rings fading lighter with distance, horizontal kasumi mist bands, fog toward horizon haze, and water stripes that thin toward the moon road. UI depth is a hybrid of a printed double border (inset rings) and a soft, dark, ambient drop shadow that lifts paper slips off the night. Shadows are always blurred and dark-neutral or warm-dark; none is a hard offset.

### Shadow Vocabulary
- **Slip lift** (`box-shadow: 0 6px 16px rgba(0, 0, 0, 0.28)`): slip buttons and the date field at rest.
- **Seal glow** (`box-shadow: inset 0 0 0 2px rgba(248, 236, 216, 0.28), 0 6px 16px rgba(60, 10, 0, 0.35)`): seal button; hover deepens to `0 8px 22px rgba(60, 10, 0, 0.45)`.
- **Key-block double border** (`box-shadow: inset 0 0 0 3px var(--paper), inset 0 0 0 4px var(--ink), 0 8px 24px rgba(0, 0, 0, 0.35)` on a 2px ink border): the cartouche.
- **Sheet double border** (`box-shadow: inset 0 0 0 5px var(--paper), inset 0 0 0 6px rgba(20, 20, 20, 0.5), 0 24px 60px rgba(0, 0, 0, 0.5)`): proof sheet; the rings dialog uses the same with `0 30px 80px rgba(0, 0, 0, 0.6)`.
- **Toast** (`box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35)`).
- **Proof hover** (`box-shadow: 0 8px 18px rgba(30, 20, 0, 0.18)` with a 2px rise).

### Named Rules
**The Key-Block Rule.** A large paper surface gets a 2px ink border plus an inner inset ink ring, like a carved key-block line. Small slips get a single 1.5px ink border.

## Shapes

Corners are almost square: 2px on every paper slip, 3px on the seal button, 6px on the seal stamp (and about 7% of size on canvas). The seal stamp sits rotated -4 degrees with an uneven inked inner ring and a multiplied noise texture, so it reads as pressed, not rendered. The slider thumb is a small 18px vermilion square, also rotated -4 degrees. In 3D, every tree and the figure carry a back-face ink hull (0.18 world units on wood, 0.06 on leaves) and toon materials on a nearest-filtered 3-step ramp.

## Components

### Buttons
- **Shape:** near-square corners (seal 3px, slip 2px), minimum 48px tall; text buttons 44px.
- **Seal (primary):** vermilion with seal-cream mincho text, 14px 22px padding, faint cream inner ring. One per cluster.
- **Slip (secondary):** paper with a 1.5px ink border and ink mincho text, 13px 18px padding, slip-lift shadow.
- **Text (tertiary):** moon-soft gothic 14px, underlined with a faint cream line offset 5px; outbound links carry a 12px stroked SVG arrow.
- **Hover / Focus:** seal brightens to seal-hi and its shadow deepens; slip lightens to paper-hi; text button goes full moon-cream with a vermilion underline. Press scales to 0.97 (the seal also tilts -0.6 degrees). Focus everywhere is a 2px vermilion outline, 3px offset.

### Inputs / Fields
- **Date field:** a paper slip (light colour scheme) with a 1.5px ink border, 2px corners, 18px gothic ink text, 11px 14px padding, 48px tall, sitting beside the seal button in one row.
- **Fast-forward slider:** 2px cream track at 45% alpha with a rotated vermilion square thumb.
- **Error:** a single line of warm salmon text under the field, announced as an alert.

### Cards / Containers
- **Proof sheet:** a paper slip with the key-block double border holding a grid of proof cards.
- **Proof card:** bright washi with a faint 1px ink border at 28% and 2px corners; a 2:1 night thumbnail (bokashi ground, cream moon, ink silhouette of the species) with a 1px ink border, then a 16px mincho name and 11.5px faded-ink metadata. Hover darkens the border to full ink and rises 2px.
- **Toast:** a paper slip with a 1.5px ink border slipping up with a -1 degree tilt, the key number in vermilion 800; it holds for about 2.6s.

### Navigation
There is no navigation chrome. The vertical title cartouche is the only persistent element; after the reveal a second, aged-paper slip beside it names the species and age.

### Colophon (signature)
Results set directly on the night, never on a panel: a mincho headline, then stat lines separated by night-rule hairlines with an 800 26px leading figure, a fact line, the fast-forward slider, a seal + slip action row, a quiet row of text buttons, and a 12px sky line stating the sky's time, date and moon phase.

### Seal Stamp and Baren Wipe (signature)
At the reveal, a paper-coloured wipe draws off the print right to left (1.2s, cubic-bezier(0.7, 0, 0.2, 1)), then a 96px vermilion seal carrying the birth year and month·day stamps down from 1.7x scale and -14 degrees to rest at -4 degrees (0.7s, 1.15s delay). Reduced motion shows the seal at rest with no wipe.

### Share Prints (signature)
The 1080x1350 poster and the 1080x1080 rings card are drawn on canvas in the same language: washi fill with speckle and fibres, a 36px paper margin with a 2px ink rule around the scene, vertical cartouches top right, a mincho headline over a night fade, and the seal lower right. Rings are printed in two woods (light and dark earlywood bands) with ink ring lines.

## Do's and Don'ts

### Do:
- **Do** keep the 12px paper frame and the washi grain above every screen; the viewport is always a sheet of paper.
- **Do** make exactly one action per cluster a vermilion seal; everything else is a paper slip or an underlined text button.
- **Do** give every paper surface a sumi ink border: 1.5px on small slips, 2px plus an inset ink ring on large ones.
- **Do** set headlines, buttons, toasts and important numbers in Shippori Mincho, and reserve Zen Kaku Gothic New for small labels and metadata.
- **Do** protect text on the night with a large soft radial or linear darkening of the scene, not a panel.
- **Do** outline every 3D object with a back-face ink hull and shade it on the 3-step toon ramp.
- **Do** keep corners at 2-3px on controls and 6px only on the seal.
- **Do** let atmospheric fade (hill rings, mist, fog to horizon haze) carry depth in the scene.

### Don't:
- **Don't** use glass, translucent blurred panels, or grey cards; the build has two materials, night and paper.
- **Don't** use sans KPI tiles for results; numbers sit in mincho stat lines in the colophon.
- **Don't** auto-orbit the camera; the view turns only when the visitor drags.
- **Don't** render foliage as faceted low-poly blobs.
- **Don't** add a second accent hue; the only warm lights besides vermilion are the lantern amber in the scene and the species' own leaf, bloom and autumn colours.
- **Don't** use hard offset shadows; every shadow here is blurred.
