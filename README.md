# TYPEVA 0.1.0

**Words into works.**

A working local-first font and typography editor, with a Windows desktop wrapper. Projects and artwork remain on your device; no account, paid storage, AI service or cloud upload is needed.

## Working features

- Word Designer: compose Latin text from bundled or imported OTF/TTF fonts, then edit individual outline objects.
- Font Studio: draw Latin glyphs, import outlined SVG, seed from a reference font, or import Latin glyphs from an existing font.
- Select/move, rectangle, ellipse, pen polygons, freehand filled strokes and node/curve-handle editing. Convert a straight segment to a cubic curve.
- Position, scale, rotation, fill, stroke, opacity, visibility, layer duplication and deletion.
- Whole-letter, position, scale and individual-node locking.
- Collect unique title letters into a new font project; repeated characters use the last occurrence and are normalised to a 700-unit cap height.
- Poster context preview, locked by default and deliberately excluded from export unless selected.
- Built-in and user-saved flourish library; insertion creates an independent editable copy.
- IndexedDB autosave, downloadable `.typeva` projects, workspace backups, undo/redo and named snapshots.
- SVG outlines, transparent PNG, layered raster PSD, and installable OTF containing designed glyphs.
- Local font-width controls, composition kerning, type preview, dark/light interface and keyboard shortcuts.
- A bundled-font build with offline browser caching and Tauri desktop packaging.

## Run locally

Requires Node 24.

```sh
npm ci
npm run dev
```

Build and serve the browser version:

```sh
npm test
npm run build
npm run preview
```

The `dist/` folder is a static website suitable for free static hosting. Offline web use requires one successful online load and service-worker installation on HTTPS or localhost. Native Windows builds package the frontend locally.

## Windows

The `Build TYPEVA for Windows` GitHub Actions workflow runs tests and builds a Tauri NSIS `.exe` installer plus the application executable. Successful runs expose a `TYPEVA-0.1.0-Windows-x64` artifact under Actions.

To compile on Windows, install Rust and the Tauri Windows prerequisites, then run:

```sh
npm ci
npm run tauri build -- --bundles nsis
```

The desktop build uses Windows WebView2. The setup package detects the runtime; a machine without it may need internet access during initial setup. The application itself works offline after installation. The portable application executable also requires the WebView2 runtime. Windows artifacts are unsigned in this first release.

## Format details and current limits

- OTF export writes outlines, Unicode mappings, advances, space and `.notdef`; it exports a partial character set and blocks open contours. Composition kerning is not yet written into the exported OTF.
- PNG is flattened. PSD has individual named **raster layers**, not live type or vector shapes. SVG has editable vector paths.
- Adobe-native AI export, PDF, advanced warps/joins, complete Malayalam shaping, variable fonts and cloud sync are not implemented.
- Development bridge sources are included under `integrations/`: an Illustrator SVG-import script and a Photoshop UXP Smart Object panel. They require host-app testing and are not packaged or verified Adobe plugins. See `integrations/README.md`.
- First release supports Latin per-character outline composition. Imported complex-script fonts are not equivalent to full shaping support.
- Project files may include poster/reference images. Browser storage depends on available device space; keep downloadable project backups. Imported font binaries are not embedded in projects; existing outlines reopen, but regenerating a word with the same imported font requires importing it again.

## Validation

Nine automated geometry/font/import tests verify font round-tripping, closed contours, SVG path normalisation, word collection, fitting, context export, project validation and lock persistence. Browser checks verified local reopening, position locks, flourish reuse, poster exclusion, SVG/PNG/PSD/OTF downloads and a 390px layout. The exported PSD was independently parsed to confirm its dimensions and eight named layers. A production-build check also verified offline reload, blank-glyph drawing, node dragging, conversion to cubic curves and named snapshots with networking disabled.

## Branding and earlier design work

TYPEVA is pronounced **TYPE-vuh**. The current ribbon-T implementation is `public/typeva-icon.svg`. The brand wordmark uses the bundled Manrope family.

Earlier Font Studio explorations and screen boards remain in `design/`, `all-windows.html`, `design-identity.html`, and the design documents for reference. Those are historical visual concepts and include planned features beyond the current editor. `index.html` now opens the real TYPEVA application.

## Third-party assets

Manrope and Instrument Serif include their OFL notices under `public/fonts/`. Bundled DejaVu fonts include their license in the same folder. JavaScript dependency notices are in `public/licenses/`. When modifying or distributing a font you import, retain the applicable source-font license and comply with its naming requirements.
