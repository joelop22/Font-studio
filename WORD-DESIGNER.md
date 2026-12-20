# Word Designer

Word Designer is the dedicated name for Font Studio's lettering and typography-composition workspace. It creates a particular title, wordmark or short composition using existing typefaces, custom font glyphs, drawn shapes and flourishes. It does not require a complete alphabet before a title can be designed.

This milestone is a visual concept and behavior specification, not a working typography engine.

## Workflow

1. Enter a word or short phrase and choose a font or custom glyph set.
2. Choose a straight, curved or stacked layout.
3. Adjust text spacing, size, alignment and line arrangement while text is still live.
4. Preserve an editable text source and convert a copy to vector outlines when detailed letter reshaping is needed.
5. Select individual letter occurrences to adjust paths, position, scale and rotation.
6. Join compatible outlines, draw a swash or add a decorative shape.
7. Apply fills, strokes and effects; compare editable composition variations.
8. Save the native project and export the finished artwork through a validated export engine.

## Interface

| Area | Controls |
| --- | --- |
| Left | Word input, font selector, letter layers, Add text, Add flourish, layout choices |
| Canvas | Composition, selected letter handles, artboards, zoom and alignment guides |
| Right / Text | Font, size, tracking, line spacing, alignment, text direction when supported |
| Right / Shape | Position, scale, rotation, bend, wave, perspective and freeform controls |
| Right / Style | Fill, gradient, stroke, shadow, extrusion and texture where supported |
| Floating toolbar | Select, node edit, pen, path join, text and shape tools |
| Bottom | Named composition variations, artboard size and zoom |

The concept image uses an ESTELLA festival title, with a selected L and an extended underline. The samples and numerical fields are illustrative; no particular installed font, finished font file or transformation algorithm is supplied.

## Editing rules

- Text and outline editing are distinct states. Show **Make editable / Convert to outlines** only before conversion. Once paths are selected, show an **Outlined letters** status instead. The image combines these states to illustrate the control's location.
- Preserve the original text, font reference and per-letter mapping alongside the outline copy. Later text changes must not silently discard custom path edits; offer an explicit regenerate or keep-outlines choice.
- Changes affect the selected occurrence in the title. Updating the reusable source font is a separate explicit action with an affected-glyph preview.
- Join letters operates on compatible paths and retains enough history to undo it. Do not silently delete counters or detach unselected shapes.
- Bend, wave, perspective and freeform controls are proposed vector operations. Their implementation and export behavior require dedicated work; do not implement them as raster-only preview tricks while claiming editable vector output.
- Layout and style variations start from deterministic editable presets. No generative AI service is assumed.
- Flourishes are separate editable paths until deliberately joined. Keep decorative objects separate from the installable font unless explicitly promoted to glyph data.
- Existing font licenses still apply to font use and distribution. Artwork export must not package font binaries without authorization.

## Export targets

- **PNG:** flattened artwork with optional transparent background and explicit pixel dimensions.
- **SVG / PDF:** vector outlines where the implemented features allow them; document any rasterized effects.
- **PSD:** planned layered output, with pixel/vector/live-text support specified precisely when implemented.
- **AI workflow:** open a supported SVG/PDF in Illustrator and save as AI; no direct native AI engine is promised.

Word Designer artwork export does not create an installable font. Reusable font generation belongs to Font Studio's font-authoring workflow.
