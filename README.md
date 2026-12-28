# TYPEVA 0.4.0

**Words into works.**

A working local-first font and typography editor, with a Windows desktop wrapper. Projects and artwork remain on your device; no account, paid storage, AI service or cloud upload is needed.

## Working features

- Project workspaces open with an icon-only navigation rail; expand/collapse manually, with tooltips, keyboard-accessible labels and an overlay on small screens.

- Adjustable corner rounding for all eligible corners or selected anchors, with curve-aware tangency, tight-radius clamping and live previews. Reopen the tool to adjust the radius; manual anchor editing bakes the result.
- Stroke to outline with width, butt/round/square caps, miter/round/square joins and optional fill merge. Results are editable closed polygon contours; curve precision is selectable.
- Text on an arc, circle or custom path in Word Designer, with tracking, alignment, size, offset, reverse direction and fit-to-path. Keep letter outline edits while changing placement; editable custom baselines reflow lettering. Detach letters for free transforms.
- Printable vector font proof PDFs in A4 or US Letter: glyph overview, optional missing glyphs, current/all designed styles, and actual 12/24/36/48/72 pt samples shaped from the generated outline-only font.
- Word Designer: compose Latin text from bundled or imported OTF/TTF fonts, then edit individual outline objects.
- Font Studio Character Setup: English and Malayalam character browsers with letter/mark/number groups, chillus, other script signs, character-name and Unicode search.
- Compatible reference families, authentic weight and italic/oblique faces, live outline previews, and editable / blank / ghost-reference starting canvases. Unavailable faces are marked clearly.
- Independent Regular, Bold, Italic and Bold Italic project styles, with protected glyph/all-style copying and separate style export names and OTF weight/italic metadata.
- Reference imports persist locally without changing saved drawings. Copy a complete character group from a chosen face with existing glyphs skipped by default.
- Malayalam word proof uses bundled HarfBuzz shaping and Noto Sans Malayalam. Your edited base outlines replace matching reference forms; conjuncts and layout continue to follow the reference font. This is distinct from the outline-only font export.
- Pen: click corners, drag Bézier handles, preview the next segment, finish open with Enter or close by clicking the first anchor / Shift+Enter.
- Curvature Pen: automatic smooth curves with double-click corners. Select with Shift+P.
- Add/remove anchor tools; curve insertion uses exact de Casteljau subdivision to preserve the outline.
- Node editing: Corner / Smooth / Symmetric handles, Alt to break a handle, Shift-click and marquee selection across objects, arrows to nudge, Shift+arrows for 10 units, anchor locks, Close Path and Join Endpoints.
- Freehand smoothing, adjustable width, straight-line mode, temporary Shift straightening at 45° increments and post-draw straightening of strokes created in this version.
- Zoom tool, cursor-centred Ctrl+scroll, editable zoom percentage, 100%, Fit, Fit glyph/selection, Hand tool and Space-drag panning. These change the view only.
- Top/left rulers that track pan and zoom. Font units use baseline zero, increasing upwards; Word Designer supports px/mm/in at 96 px/in.
- Drag guides from rulers; double-click to set an exact position, lock, hide or delete. Manage guides from the inspector. Snap to guides, baseline and nearby anchors; grid snapping is optional.
- Remembered blank/reference starting preference for new glyphs, selectable reference font and optional ghost reference. Existing glyphs reopen their saved outlines, transforms, strokes and anchor settings.
- Stable numeric controls update the artwork without rebuilding inputs or scrolling the interface. A continuous field edit is one undo step.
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

The `Build TYPEVA for Windows` GitHub Actions workflow runs tests and builds a Tauri NSIS `.exe` installer plus the application executable. Successful runs expose a `TYPEVA-0.4.0-Windows-x64` artifact under Actions.

To compile on Windows, install Rust and the Tauri Windows prerequisites, then run:

```sh
npm ci
npm run tauri build -- --bundles nsis
```

The desktop build uses Windows WebView2. The setup package detects the runtime; a machine without it may need internet access during initial setup. The application itself works offline after installation. The portable application executable also requires the WebView2 runtime. Windows artifacts are unsigned.

## Format details and current limits

- OTF export writes outlines, Unicode mappings, advances, space and `.notdef`; it exports a partial character set and blocks open contours. Composition kerning is not yet written into the exported OTF.
- PNG is flattened. PSD has individual named **raster layers**, not live type or vector shapes. SVG has editable vector paths.
- Adobe-native AI export, general artwork PDF export, advanced warps/boolean operations, complete custom Malayalam font shaping/export, variable font editing/export and cloud sync are not implemented.
- Development bridge sources are included under `integrations/`: an Illustrator SVG-import script and a Photoshop UXP Smart Object panel. They require host-app testing and are not packaged or verified Adobe plugins. See `integrations/README.md`.
- Word Designer, including text on a path, composes Latin titles. Custom text baselines are editor-only by default and excluded from SVG/PNG/PSD exports, even when poster context is included. Text-path projects use schema version 2 and require TYPEVA 0.4 or later; other projects retain schema version 1.
- Font proof PDF samples use the generated font without reference fallback; missing characters appear as .notdef boxes. Open contours are marked in the overview and must be closed before size samples are generated. Print at 100% for actual point sizes.
- Word Designer composes Latin titles. Font Studio edits English and Malayalam Unicode character outlines. Malayalam proof uses the reference font’s shaping; exported OTFs do not include Malayalam substitution or positioning rules and require an explicit outline-only export acknowledgement.
- Project files may include poster/reference images. Browser storage depends on available device space; keep downloadable project backups. Font Studio reference faces are stored locally, but font binaries are not embedded in downloaded project/workspace backups; moving to another device requires importing those faces again. Word Designer font imports remain session based. Existing vector outlines always reopen independently of the source font.

## Validation

51 automated tests verify font round-tripping, exact curve splitting, smooth/symmetric handles, locks, joining transformed paths, closed contours, font-unit conversions, cursor-centred zoom, project validation, style migration/copy isolation, zero-width marks, authentic face coverage, OTF style metadata, Malayalam sign reordering and saved editor metadata.

Browser regression checks cover reference/blank glyphs, stable number controls and grouped undo, Pen/Curvature editing, anchor insertion/deletion, cross-path marquee selection, joining, nudge/locks, Ctrl+scroll and Space-pan, ruler-created guides, exact positions, straightening, snapping, zoom controls, project reload and SVG/PNG/PSD exports. Font Studio browser checks cover v1 database migration, protected replacement/group import, independent styles, Malayalam search/marks, ghost tracing, unavailable faces, word proof controls and locally persisted imports. PSD output is independently parsed to verify layers. Production checks cover offline reload, OTF export, a 900×640 desktop window, a 390px layout and offline lazy-loaded Malayalam WebAssembly proof under the desktop content-security policy.

New creative-tool browser checks cover live corner previews and re-adjustment, stroke outlining, PDF generation, curved text, reverse/tracking, preserved outlines, custom-baseline edits, saved layout bindings, protected text rebuilding and clean SVG/PNG/PSD exports.

Run optional browser checks after installing Playwright and a compatible Chromium. The browser test dependencies are not included in the application:

```sh
npm install --no-save --package-lock=false playwright @sparticuz/chromium
node scripts/browser-regression.mjs
node scripts/browser-font-studio.mjs
node scripts/browser-creative-tools.mjs
npm run build
node scripts/browser-production.mjs
```

`PLAYWRIGHT_MODULE` and `CHROMIUM_MODULE` may point to installed module entry files. `TYPEVA_SCREENSHOTS` optionally names a directory for diagnostic screenshots. The Windows workflow runs the automated tests and production build; native Windows interaction still requires a desktop smoke test.

## Branding and earlier design work

TYPEVA is pronounced **TYPE-vuh**. The current ribbon-T implementation is `public/typeva-icon.svg`. The brand wordmark uses the bundled Manrope family.

Earlier Font Studio explorations and screen boards remain in `design/`, `all-windows.html`, `design-identity.html`, and the design documents for reference. Those are historical visual concepts and include planned features beyond the current editor. `index.html` now opens the real TYPEVA application.

## Third-party assets

Manrope, Instrument Serif and Noto Sans Malayalam include their OFL notices under `public/fonts/`. The bundled Malayalam Regular/Bold faces are static instances of the upstream Noto Sans Malayalam variable font; provenance is recorded in `public/fonts/TYPEVA-REFERENCE-FONTS.md`. Bundled DejaVu fonts include their license in the same folder. JavaScript dependency notices and the HarfBuzz license are in `public/licenses/`. When modifying or distributing a font you import, retain the applicable source-font license and comply with its naming requirements.
