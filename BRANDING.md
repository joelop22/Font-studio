# Font Studio — visual identity v0.1

Working product name: **Font Studio**. Tagline: **Make every letter yours.**

## Logo

The mark combines an upright F and an S terminal. Small square nodes reference path editing. Use the full wordmark in the dashboard header and public identity; use the mark alone in compact editor chrome and the app icon.

Keep clear space equal to one stem width. Recommended minimum icon size is 24 px; below this size, omit the small node accents. Avoid stretching, rotating, glow effects, or placing the mark on a busy background. Check distinctiveness and name availability before a public commercial launch; this package does not establish trademark clearance.

## Color tokens

| Token | Value | Role |
| --- | --- | --- |
| Charcoal | `#111210` | App shell, dark logo |
| Panel | `#1A1C18` | Sidebars, dialogs |
| Ivory | `#F3F0E8` | Canvas, primary dark-surface text |
| Electric lime | `#D7FF62` | Main action, selected paths, active controls |
| Muted gray | `#8C8E85` | Supporting decoration and secondary labels where contrast permits |
| Border | `#34372F` | Panel boundaries |

Selected states need a border or icon in addition to color. Verify actual text contrast in implementation; use a lighter gray when muted gray is insufficient for small text.

## Typography and shape

Use the system sans-serif stack initially: `Inter, ui-sans-serif, system-ui, sans-serif`. Inter is an optional future dependency and is not bundled here. Use `ui-monospace, monospace` for dimensions and code points. Labels should remain readable, with restrained uppercase use. Main headings are confident and compact. Controls use 8–12 px corners; floating toolbars use capsule corners. Reserve translucency for overlays and the floating toolbar so document content stays clear.

## Screens

1. **Your studio**: projects, font / lettering filters, recent work, new project action.
2. **Glyph editor**: character grid left, ivory vector canvas center, metrics / layers right, live word preview underneath, floating tools.
3. **Typography composer**: per-letter layers, artboard, position / scale / rotation / appearance controls. Separate “edit this occurrence” and “update font glyph” actions.
4. **Export**: preview, format, dimensions and relevant options; state the exact editability of each output. Hide irrelevant raster settings for font export. Disable unimplemented formats and explain their availability.

## Interaction rules

- Show “Saved locally” only after a successful local persistence write. Warn that local storage is not a backup; offer a project download.
- Canvas tools must have tooltips and keyboard shortcuts; dialogs need labels, focus management and Escape support.
- Keep editing tools desktop-first. Collapse side panels on narrow displays and support project review / preview on phones. Detailed mobile path editing is a later design task.
- Do not imply all glyphs in the preview are custom if unfinished glyphs use a fallback. Mark fallback characters explicitly.
- Every selected path has visible nodes and handles. Use distinct visual styles for guides versus real outlines.
- Preserve an editable native project alongside flattened or outlined exports.

## Design status

These boards establish visual direction, not final engineering requirements. Font metrics, control labels and placeholder project counts in the images are illustrative. The production glyph editor must implement font-coordinate transforms rather than infer geometry from the concept image.
