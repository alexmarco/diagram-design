# Blueprint and Whiteboard validation

The comparison uses the same library data model and the same diagnosis and mitigation flow for all four looks. Each image is 760 pixels wide. The four versions share the same box positions, text and connectors. For this comparison, the library legend was split into two lines, and the mitigation labels were shortened or wrapped across all four versions. The initial Blueprint exports had clipped these labels because of the monospaced font.

| Profile | Library loans | Diagnose and mitigate |
| --- | --- | --- |
| Base | [PNG](base/library.png) · [Excalidraw](base/library.excalidraw) · [SVG](base/library.svg) | [PNG](base/incident-mitigate.png) · [Excalidraw](base/incident-mitigate.excalidraw) · [SVG](base/incident-mitigate.svg) |
| Technical Minimal | [PNG](technical-minimal/library.png) · [Excalidraw](technical-minimal/library.excalidraw) · [SVG](technical-minimal/library.svg) | [PNG](technical-minimal/incident-mitigate.png) · [Excalidraw](technical-minimal/incident-mitigate.excalidraw) · [SVG](technical-minimal/incident-mitigate.svg) |
| Blueprint | [PNG](blueprint/library.png) · [Excalidraw](blueprint/library.excalidraw) · [SVG](blueprint/library.svg) | [PNG](blueprint/incident-mitigate.png) · [Excalidraw](blueprint/incident-mitigate.excalidraw) · [SVG](blueprint/incident-mitigate.svg) |
| Whiteboard | [PNG](whiteboard/library.png) · [Excalidraw](whiteboard/library.excalidraw) · [SVG](whiteboard/library.svg) | [PNG](whiteboard/incident-mitigate.png) · [Excalidraw](whiteboard/incident-mitigate.excalidraw) · [SVG](whiteboard/incident-mitigate.svg) |

## Checks

- Restyling and structural validation passed for all eight comparison scenes. The second application of each design produced identical files.
- The same structural checks passed with Blueprint and Whiteboard on the three other incident views and four gallery examples covering sequence, state, concept and architecture. These additional checks did not include visual inspection.
- Blueprint and Whiteboard passed the same text-contrast tests as the base and the two earlier profiles. Embedded SVGs retain their original colors when restyled. Verify the icon stroke and tile on a dark canvas.

To reproduce the check from PowerShell, use the same design for styling and validation.

```powershell
$skill = 'skills/excalidraw-diagram'
$case = 'docs/evaluations/diagram-skill/style-profile-validation/second-delivery/blueprint/library.excalidraw'
$design = "$skill/styles/blueprint/DESIGN.md"
node "$skill/scripts/validate.js" $case --design $design
node "$skill/references/render_excalidraw.js" $case --width 760 --scale 1
```

## Default recommendation

Prefer Technical Minimal for new technical documentation when the request and project design leave the style open. Its sans-serif type kept identifiers and branch labels compact in both cases. The base and Whiteboard use a handwritten face, which suits guided explanations. Blueprint provides a legible dark alternative after accounting for the width of monospaced labels. The comparison reflects a direct visual review of two examples without timed reading or repeated generation.

Apply the recommendation in the guidance for new drawings. A change to the base design would also change the tokens inherited by partial project designs. Keep the existing precedence for explicit paths and project designs.
