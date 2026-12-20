# Font Studio

**Letters, made yours.**

Second design direction for a custom font and typography editor. This design milestone contains branding, editable SVG logo assets, and 27 desktop screen/dialog concepts across 13 boards. It is a design package, not a working font editor.

## Review all windows

Open `all-windows.html` for the searchable screen gallery, image enlargement, keyboard navigation and implementation notes. It covers 27 screens and states across 13 boards, including the existing dashboard and editor. The gallery is responsive for reviewing concepts on a phone; the designed product remains desktop-focused.

- [All windows gallery](all-windows.html)
- [Window specification](WINDOWS.md)
- [Word Designer concept](WORD-DESIGNER.md)
- [Machine-readable screen map](screen-map.json)

## Review the identity

Open `index.html` in a browser. No install or build is required. It presents the second identity, glyph editor and dashboard concepts with an image zoom dialog. Original boards remain available through the footer. The page optionally loads Instrument Serif and Manrope from Google Fonts, with local font fallbacks.

- [Second brand identity](design/v2/brand-identity.png)
- [Second glyph editor](design/v2/glyph-editor.png)
- [Second dashboard](design/v2/dashboard.png)
- [Second-direction specification](DESIGN-V2.md)
- [Publishing plan](PUBLISHING.md)

The PNG boards are generated visual concepts, so small UI labels and controls are illustrative. The SVG marks are manually constructed editable interpretations for implementation. They are not traced pixel-for-pixel from the boards. “FS Grotesk” on the identity board is a specimen label, not a font supplied with this package.

## Current logo assets

- `assets/brand/v2/mark.svg` — simplified f symbol
- `assets/brand/v2/app-icon.svg` — second-direction app icon
- `assets/brand/v2/wordmark.svg` — lowercase Instrument Serif live-text wordmark with serif fallback

## Archived first-direction logo assets

- `assets/brand/mark-dark.svg` — dark mark for light surfaces
- `assets/brand/mark-light.svg` — ivory mark for dark surfaces
- `assets/brand/mark-lime.svg` — lime mark for dark surfaces
- `assets/brand/app-icon.svg` — rounded app icon
- `assets/brand/wordmark.svg` — horizontal lockup; text uses a system-font fallback and should be outlined in a vector editor before final print production

## Product scope

Font Studio will connect two workflows: designing reusable font glyphs and composing one-off typography. Planned features include a vector editor, glyph grid, spacing / kerning, live previews, reusable components, per-letter transformations, layers, and local project storage.

No font, PSD, PNG or AI export engine is implemented in this milestone. Initial production targets are PNG, SVG and OTF; layered PSD follows. AI interoperability starts with opening SVG/PDF in Illustrator and saving as AI. Native AI output remains a separate integration task.

## Local design review

Open `index.html`, or serve this folder with `python3 -m http.server 8000` and open http://localhost:8000. The review page works without build dependencies and falls back to local fonts when optional Google Fonts CSS is unavailable. Its PNG links require keeping the `design/` folder alongside it.
