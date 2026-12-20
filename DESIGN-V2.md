# Font Studio — second direction

**Letters, made yours.**

This direction responds to the request for a refined brand, a different font and a better interface. It is the current concept shown by `index.html`. The first direction is preserved under `design/` and `assets/brand/` for comparison; current visual boards are under `design/v2/` and current vector interpretations under `assets/brand/v2/`.

## Typography

- **Brand / large display text:** Instrument Serif, regular; lowercase wordmark with generous optical spacing.
- **Interface:** Manrope, regular / medium / semibold; readable labels and restrained emphasis.
- **Measurements:** system monospace.

The concept PNGs are generated artwork inspired by this pairing, not exact font specimens. The gallery optionally loads the actual families through Google Fonts CSS and uses local fallbacks if unavailable. No font binaries are bundled. The wordmark SVG contains live text and needs Instrument Serif installed to match the intended typeface; outline it in a vector editor for final distribution. The f mark is a manually drawn vector interpretation rather than an exact trace of the generated board.

Font sources:
- https://fonts.google.com/specimen/Instrument+Serif
- https://github.com/google/fonts/tree/main/ofl/instrumentserif
- https://fonts.google.com/specimen/Manrope
- https://github.com/google/fonts/tree/main/ofl/manrope

## Palette

| Token | Color | Role |
| --- | --- | --- |
| Soft black | `#171719` | Shell and letterforms |
| Warm paper | `#F5F2EC` | Editing surface and text on dark surfaces |
| Quiet lavender | `#B9A5F5` | Selected state and primary actions |
| Stone | `#9B999F` | Decorative / secondary elements when contrast permits |

Use lavender with soft-black text for filled buttons. Do not rely on lavender alone for small text or selected-node visibility on paper; use a dark border and a distinct shape. Text contrast and controls require implementation checks.

## Logo

The primary identity is a lowercase serif wordmark. A single sculptural f with a small square accent serves as the compact symbol. Use the simple mark rather than the previous interlocked FS construction. Keep the brand wordmark separate from the functional sans-serif UI text.

## Editor improvements

1. A narrow navigation rail opens Projects, Draw, Components and Settings.
2. A floating vertical toolbar keeps drawing tools near the canvas.
3. A bottom character tray replaces the full-height left character grid. Provide keyboard navigation, category filters, scrolling and a missing-character indicator when built.
4. One contextual right inspector groups Letter metrics, Appearance and Layers. Add controls only when the current selection needs them.
5. The paper canvas has optional guides and only the relevant selected handles. Show actual font metric names and values in implementation; placeholder H/B labels in the artwork are not the final specification.
6. A Font / Lettering switch makes the two workflows explicit. Preserve separate state and handle unsaved work during switches.
7. Preview and Export stay in the top right. Add a live word preview underneath the character tray, collapsible when more canvas space is needed.

## Dashboard improvements

- Three starting actions: Create a font, Design lettering, Import artwork.
- One project search, one All / Fonts / Lettering filter and consistent project cards.
- Show real save states and distinguish local projects from imported files.
- The dates, counts and filenames in the PNG are illustrative. A shown `.ai` or `.fnt` filename does not establish import/export support. Use a defined native project format in implementation.

## Current status

The second direction now covers 27 desktop screens and dialog states across 13 visual boards. See `all-windows.html`, `WINDOWS.md` and `screen-map.json`. It includes the typography composer, effects, imports, spacing, kerning, previews, libraries, exports, preferences, snapshots, first-visit and recovery states. The first direction remains archived. No drawing or font-export engine has been built. The publishing plan remains web app, then installable PWA, with a possible Windows package later.
