# Font Studio — complete desktop window concepts

**27 screens and dialog states across 13 boards.** This is the design specification for the local-first desktop web editor. `all-windows.html` is a searchable review gallery; it does not implement the editor or export engines.

The visual direction uses an Instrument Serif-inspired brand, Manrope-inspired UI text, soft black, warm paper and lavender. Generated artwork is illustrative: glyph counts, progress, dimensions, codepoints, sample font metadata and filenames must be computed from real data in the product. Image labels are not a substitute for the behavior notes below.

## Screen index

| Board | Screens / states | Concept |
| --- | --- | --- |
| Your studio | Dashboard | [PNG](design/v2/dashboard.png) |
| Glyph editor | Glyph editor | [PNG](design/v2/glyph-editor.png) |
| Project & overview | New project; Font overview | [PNG](design/v2/windows/01-project-and-overview.png) |
| Import & trace | Import SVG; Trace reference | [PNG](design/v2/windows/02-import-and-trace.png) |
| Spacing & kerning | Spacing; Kerning | [PNG](design/v2/windows/03-spacing-and-kerning.png) |
| Word Designer | Word Designer | [PNG](design/v2/windows/11-word-designer.png) |
| Lettering & effects | Typography composer; Appearance & effects | [PNG](design/v2/windows/04-lettering-and-effects.png) |
| Preview & font details | Live type tester; Font details | [PNG](design/v2/windows/05-preview-and-font-details.png) |
| Library & components | Library; Components | [PNG](design/v2/windows/06-library-and-components.png) |
| Artwork & font export | Export artwork; Export font | [PNG](design/v2/windows/07-artwork-and-font-export.png) |
| Settings & history | Preferences; Project history | [PNG](design/v2/windows/08-settings-and-history.png) |
| Dialogs & export states | Unsaved changes; Delete project; Review missing characters; Export progress; Export ready; Import error | [PNG](design/v2/windows/09-dialogs-and-states.png) |
| First visit & recovery | First visit / empty studio; Local save recovery | [PNG](design/v2/windows/10-first-visit-and-recovery.png) |

## Word Designer addition

The dedicated Word Designer screen supplements the initial typography-composer and effects concepts. It focuses on expressive title lettering, per-letter outlines, swashes, joining, layout choices and editable variations. See [Word Designer](WORD-DESIGNER.md) for live-text / outline-state rules and export scope.

## Screen behavior

### Your studio

The main workspace for returning to projects and starting new work.

- **Dashboard:** Create a font, design lettering or import artwork. Show only real projects and successful local-save states. Concept dates and filenames are placeholders.

### Glyph editor

A large drawing surface with a contextual inspector and a compact character tray.

- **Glyph editor:** Select a character, edit outlines, adjust bearings and inspect a live preview. Implement real baseline, x-height and cap-height labels; the image's H/B labels are placeholders.

### Project & overview

Choose the project type and see exactly which font characters have been designed.

- **New project:** Name the project, choose Font or Lettering, select a character set and start blank or with SVG artwork. Font-only fields disappear in Lettering mode.
- **Font overview:** Review coverage by uppercase, lowercase, numbers and symbols. Continue drawing or inspect missing characters. Derive counts and progress from actual project data.

### Import & trace

Bring in vector artwork or use a photograph as a manual tracing reference.

- **Import SVG:** Preview supported outlines and map them to a character. Fit-to-height and preserve-original are mutually exclusive normalization choices. Do not imply arbitrary SVG features are supported.
- **Trace reference:** Set reference opacity, move or scale the image, then lock it. Draw new paths on a separate layer. Manual tracing is the initial workflow.

### Spacing & kerning

Balance each letter's side bearings, then refine specific letter pairs.

- **Spacing:** Adjust advance width and left/right bearings while testing words. Keep the selected glyph and specimen case consistent; all dimensions use the project's font units.
- **Kerning:** Add and adjust pairs such as AV or To, reset an adjustment and preview it in words. A negative value is an adjustment to advance, not a literal distance between visible edges.

### Lettering & effects

Compose a one-off title and style it without unintentionally changing the source font.

- **Typography composer:** Position, scale and rotate individual letter occurrences. Edit this letter affects the composition; Update font glyph is a separate explicit action for reusable font data.
- **Appearance & effects:** Adjust layered fills, stroke and shadow. Keep effects editable in the native project. Rasterize only effects that the chosen export cannot represent.

### Preview & font details

Test headings and paragraphs, then define the names and metadata of the font.

- **Live type tester:** Edit sample text, size, tracking and line height. Clearly mark fallback glyphs; do not imply unsupported characters were designed. Sample presets change the testing text only.
- **Font details:** Edit family, style, PostScript name, version, designer and license. Validate naming and required metrics; never invent legal authorship or a license value for a real export.

### Library & components

Keep projects organised and reuse consistent letter parts.

- **Library:** Search and filter fonts or lettering, use folders and favourites, and open project menus. The no-results card is a separate state shown as a specimen; it replaces results when no matches exist.
- **Components:** Insert linked instances of stems, bowls or serifs. Show all affected glyphs before source edits. Allow detaching an instance before changing its local geometry.

### Artwork & font export

Separate artwork settings from font validation and explain output editability.

- **Export artwork:** PNG uses pixel dimensions and transparency. SVG uses outlined vector paths. PDF is a design target; PSD is planned. Illustrator interoperability starts with opening SVG/PDF and saving as AI.
- **Export font:** Validate font data before OTF output. Show missing characters, review them, or explicitly allow a partial character set. Always block invalid required data. TTF is planned.

### Settings & history

Set up the workspace, manage local backups and inspect earlier project versions.

- **Preferences:** Choose theme, canvas background, units, UI scale and reduced motion. Provide shortcut help and local-storage/backup controls. Persist only after a successful write.
- **Project history:** Create named snapshots, inspect an older version, restore as a new current version or download a backup. Never overwrite an existing snapshot during restore.

### Dialogs & export states

Clear decisions and recovery actions for transitions, errors and exports.

- **Unsaved changes:** Cancel stays in the current workspace. Discard explicitly drops only pending changes. Save & continue switches only after saving succeeds.
- **Delete project:** Name the project and require explicit confirmation. If backup is selected, complete that backup before removal. Cancel must remain the default safe dismissal.
- **Review missing characters:** Return to drawing or explicitly export a partial font. Missing characters are distinct from invalid font data; partial export cannot bypass validation failures.
- **Export progress:** Show real work stages and actual progress when measurable, or use an indeterminate indicator. Cancellation discards the pending output without changing the project.
- **Export ready:** Show the generated filename and an actual download action after generation succeeds. Do not claim the file has been saved to the user's device.
- **Import error:** Explain why no supported paths were imported and let the user choose another file. Leave the existing project unchanged.

### First visit & recovery

Start cleanly on a new device and protect work when local saving fails.

- **First visit / empty studio:** Show starting actions and an empty recent-project list. Hide sample projects from the real first-run workspace; invite the user to create a project.
- **Local save recovery:** Keep unsaved work open, offer a downloadable native-project backup and let the user inspect storage. Do not clear projects automatically or show a false Saved status.

## Connected workflows

- First visit or dashboard → New project → Font overview → Draw / import / trace → Spacing → Kerning → Type tester → Font details → Font export.
- Dashboard → New lettering project → Typography composer → Appearance / effects → Artwork export.
- Library → Existing project → Editor or composer. Components insert into the relevant editor.
- Any open project → History → Preview snapshot → Restore as a new current version.
- Any export → Validation → Real progress → Ready to download, or a recoverable failure.
- Leaving a dirty project → Unsaved dialog → Cancel, discard, or save successfully before navigation.

## Display and interaction rules

- Use actual font-unit transforms and clear metric names in drawing views. Spacing and kerning values remain font units, not pixels.
- Hide font-only fields for lettering projects. Allow a persistent Font / Lettering switch only when both modes belong to the same project; otherwise select another project through navigation. Guard dirty transitions.
- SVG normalization choices must be exclusive: preserve original geometry or fit to the font metrics. Never present both as simultaneously effective.
- Font coverage totals and progress must agree. The generated overview count examples are placeholders and must not be copied into code.
- Side-bearing controls and the selected glyph specimen must agree in character and case. A selected n must not silently edit N.
- The library no-results inset is a state specimen. Render it instead of the result grid when a query has no matches.
- Mark fallback characters in text tests. For full fonts, shaping, ligatures and diacritics require deliberate implementation; a visual preview alone does not establish font interoperability.
- Font export distinguishes missing optional characters from invalid required structures. A partial-export choice cannot bypass invalid contours, required glyphs or metadata errors.
- PNG, SVG, PDF and OTF panels are design targets. No format is implemented by the gallery. Enable only formats with validated engines in the eventual app. PSD and TTF are explicitly planned; direct native AI output is not promised.
- Use a distinct focus ring, readable labels and visible selected states beyond color. Bind each field to a label and show units.
- Dialogs must trap focus, restore it on close and support Escape when dismissal is safe. Use a default Cancel action for destructive decisions.
- Provide keyboard navigation for character grids, pair lists and tabs. Shortcut handling must not intercept typing in fields.
- Respect reduced motion and support zooming UI text. The review gallery adapts to a phone; full touch-based mobile glyph editing is a separate future design task.
- Local saving is not a backup. Only show Saved after a successful storage write. Preserve open work on storage failure and offer native-project download.
- Restore creates a new version. Deleting a project must not destroy unrelated snapshots or components still used by other projects.

## Empty, busy and error states

- Empty studio: no fabricated projects; show the three starting actions.
- Empty glyph: show a blank canvas with Draw or Import guidance; do not prefill it with the font fallback.
- Empty component group: invite creation or import instead of showing unrelated shapes.
- No search matches: clear query/filter action and no contradictory result cards.
- Saving: show a pending state until the write completes; failure opens recovery instead of displaying success.
- Importing: validate content before committing changes, then show mapped paths or an actionable error.
- Exporting: show real stages and measured progress, or use indeterminate progress; cancel cleanly.
- Export ready: make the generated bytes downloadable. A successful generation is not a guarantee of a completed browser download.
- Local storage full: retain the in-memory project and offer backup before any cleanup.

## Scope

This is the full first-pass desktop screen set for the proposed local-first product. No account or mandatory sign-in is required. Cloud sync, collaboration, full Malayalam font-authoring controls, variable fonts and detailed mobile editing are later product work and are not represented as completed screens here. The current trace design is manual; automated vectorization is future work.

The gallery has 11 newly generated concept boards, plus the existing dashboard and glyph-editor boards. It is navigable, searchable and downloadable; its screen images are static concepts, not a working app.
