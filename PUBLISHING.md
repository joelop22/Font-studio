# Publishing plan

## Recommendation

Ship a desktop-focused web app first, then add PWA installation and offline behavior. Keep project editing and initial exports in the browser where possible. Start without mandatory sign-in and add optional cloud synchronization only when needed.

## Stage 0 — design review

This repository is currently a static design package. A Vercel project can import the repository using the Other framework preset with no build command and the repository root as output. Alternatively serve it with any static host. Publishing this package publishes a design review page, not the Font Studio editor. Nothing has been deployed by this milestone.

## Stage 1 — browser editor

Recommended architecture: React + TypeScript + Vite, SVG-backed vector editing, worker-based expensive font/export work, and IndexedDB for local projects. Add export validation and font round-trip checks before advertising installable fonts. Keep a downloadable project format for backups and portability.

Connect GitHub to Vercel for preview and production deployments. Configure a custom domain after the product name is settled. No cloud database is required for a local-only first release. Add authentication, storage and synchronization as a separate feature with explicit conflict handling.

## Stage 2 — installable PWA

Add a manifest, app icons, HTTPS, deliberate service-worker caching, version-update handling, and offline tests. Chrome and Edge on Windows can install a supported PWA in an app window. Installation depends on browser/platform support. Do not advertise offline functionality until core editing, reopening saved projects and supported exports work offline.

## Stage 3 — Windows desktop

If native filesystem access and deeper OS integration justify it, package the editor with Tauri. Windows builds can produce an installer. Verify export performance, font interoperability, signing, update behavior and WebView requirements before distribution. A desktop wrapper does not automatically make a browser editor faster or add missing font features.

## Formats

| Format | Intended scope |
| --- | --- |
| PNG | Raster output, transparency, explicit pixel dimensions |
| SVG | Editable vector outlines |
| OTF, then TTF | Validated installable fonts; require font-engine implementation |
| PSD | Separate layers; document raster / vector / live text support precisely |
| PDF | Vector exchange after an export engine is selected |
| AI | Initially SVG/PDF import into Illustrator and Save As AI; native export is not promised |

Malayalam title composition can use a capable shaping engine and existing fonts before full Malayalam font authoring. Complete font creation requires substitutions, mark placement, conjunct behavior and cross-application checks beyond drawing individual Unicode characters.

## Official references

- https://vercel.com/docs/git/vercel-for-github
- https://web.dev/learn/pwa/installation
- https://web.dev/learn/pwa/welcome
- https://v2.tauri.app/distribute/windows-installer/
- https://learn.microsoft.com/typography/script-development/malayalam
