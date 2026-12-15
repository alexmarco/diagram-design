# Visual profile validation

The published profiles were exercised on two cases from the evaluation set. These are authored validation examples. The procedure used the repository's Node.js commands from PowerShell and included inspection of the PNGs at their export sizes.

| Case | Profile | Verified |
| --- | --- | --- |
| [Library loans](library/library.png) | Technical Minimal | Four tables, three foreign-key relationships, cardinalities at both ends, composite key `(loan_id, copy_id)`, and nullable `returned_at`. |
| [Full incident response](incident/incident-response.md) | Infographic | Confirmation, severity escalation, rollback and mitigation, recovery checks, return to diagnosis and closure. The page preserves the procedure and embeds four 760 px PNGs alongside it. |

Both cases have editable Excalidraw sources and SVG exports. The local validator accepted all five scenes. Reapplying each selected design leaves its scene identical.

- Library model. [Excalidraw](library/library.excalidraw) · [SVG](library/library.svg)
- Confirm and classify. [Excalidraw](incident/incident-classify.excalidraw) · [SVG](incident/incident-classify.svg)
- Diagnose and mitigate. [Excalidraw](incident/incident-mitigate.excalidraw) · [SVG](incident/incident-mitigate.svg)
- Verify recovery. [Excalidraw](incident/incident-verify.excalidraw) · [SVG](incident/incident-verify.svg)
- Close and follow up. [Excalidraw](incident/incident-close.excalidraw) · [SVG](incident/incident-close.svg)

The [Lucide architecture example](../../../../examples/thumbnail-service-lucide/README.md) was checked separately against the approved laboratory diagram. The geometry, labels, bindings and six embedded SVGs match.

## Reproduce the checks

Run these commands from the repository root in PowerShell.

```powershell
$skill = 'skills/excalidraw-diagram'
$cases = 'docs/evaluations/diagram-skill/style-profile-validation'
node "$skill/scripts/validate.js" "$cases/library/library.excalidraw" --design "$skill/styles/technical-minimal/DESIGN.md"
Get-ChildItem -LiteralPath "$cases/incident" -Filter '*.excalidraw' -File | ForEach-Object {
  node "$skill/scripts/validate.js" $_.FullName --design "$skill/styles/infographic/DESIGN.md"
  if ($LASTEXITCODE -ne 0) { throw "Validation failed for $($_.Name)" }
  node "$skill/references/render_excalidraw.js" $_.FullName --width 760 --scale 1
  if ($LASTEXITCODE -ne 0) { throw "Export failed for $($_.Name)" }
}
npm test
```

The incident figures use a width of 760 physical pixels at scale 1. The repository test run passed 214 tests, with 2 skipped.

The [second delivery](second-delivery/README.md) compares Blueprint, Whiteboard, Technical Minimal and the base design at 760 px.
