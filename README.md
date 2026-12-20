# Font Studio

**Make every letter yours.**

Design direction for a custom font and typography editor. This first milestone contains branding, editable SVG logo assets, and high-fidelity UI concepts. It is a design package, not a working font editor.

## Review the designs

Open `index.html` in a browser. No install or build is required. It presents the identity, glyph editor, and dashboard / typography / export concepts with an image zoom dialog.

- [Brand identity](design/brand-identity.png)
- [Glyph editor](design/glyph-editor.png)
- [Other workspaces](design/workspaces.png)
- [Brand and interface specification](BRANDING.md)
- [Publishing plan](PUBLISHING.md)

The PNG boards are generated visual concepts, so small UI labels and controls are illustrative. The SVG marks are manually constructed editable interpretations for implementation. They are not traced pixel-for-pixel from the boards. “FS Grotesk” on the identity board is a specimen label, not a font supplied with this package.

## Logo assets

- `assets/brand/mark-dark.svg` — dark mark for light surfaces
- `assets/brand/mark-light.svg` — ivory mark for dark surfaces
- `assets/brand/mark-lime.svg` — lime mark for dark surfaces
- `assets/brand/app-icon.svg` — rounded app icon
- `assets/brand/wordmark.svg` — horizontal lockup; text uses a system-font fallback and should be outlined in a vector editor before final print production

## Product scope

Font Studio will connect two workflows: designing reusable font glyphs and composing one-off typography. Planned features include a vector editor, glyph grid, spacing / kerning, live previews, reusable components, per-letter transformations, layers, and local project storage.

No font, PSD, PNG or AI export engine is implemented in this milestone. Initial production targets are PNG, SVG and OTF; layered PSD follows. AI interoperability starts with opening SVG/PDF in Illustrator and saving as AI. Native AI output remains a separate integration task.

## Local design review

Open `index.html`, or serve this folder with `python3 -m http.server 8000` and open http://localhost:8000. The review page has no external dependencies. Its PNG links require keeping the `design/` folder alongside it.
