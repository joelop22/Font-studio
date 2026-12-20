# Adobe development bridges

These are companion integration **sources**, separate from the Windows installer. They have not been run in the user's Adobe applications. No signed Illustrator extension or packaged Photoshop `.ccx` is supplied in this milestone. Check the user's exact Adobe versions and test in the host apps before distribution.

## Illustrator SVG importer

1. Export outlined SVG from TYPEVA.
2. Open the destination Illustrator document.
3. Choose File → Scripts → Other Script and select `illustrator/TYPEVA-Import-SVG.jsx`.
4. Choose the exported SVG. The bridge opens it, copies the artwork into the target document, groups it and centres it on the active artboard.

The output consists of Illustrator-native artwork that can be saved as AI through Illustrator. This is a script bridge, not a dockable plugin panel or a live round-trip link. Illustrator must be installed. A failed import may leave pasted artwork; use Illustrator's Undo if needed.

## Photoshop UXP panel source

Target: Photoshop 24.0+ with UXP API version 2. The panel chooses a local PNG and places it as a Smart Object; it can replace the selected Smart Object's contents. Keep the same export dimensions when replacing artwork to maintain predictable placement.

Load `photoshop/manifest.json` through Adobe's UXP Developer Tool for development, test in the host application, then use the Developer Tool to package a valid `.ccx` with the correct independent/Marketplace plugin ID. Do not simply rename a ZIP to `.ccx`.

The plugin does not edit `.typeva` files or install fonts. It does not convert raster content into live text or vector layers. There is no network access or cloud service requirement. A future phase can add a tested local project handoff and a dockable Illustrator companion.
