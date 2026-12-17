# 0004. One skill, two editable sources

- Status: Accepted
- Date: 2026-12-17

## Decision

Install one skill, `diagram-design`. Use Mermaid source (`.mmd`) rendered locally by Pele when notation carries the message. Use Excalidraw when the spatial arrangement, annotations or manual editing matter. Honor explicit formats and preserve the original source for edits. Never synchronize two editable representations of the same view.

ADR 0001 and ADR 0003 still govern Excalidraw. Pele owns automatic layout for Mermaid only. The agent chooses what to draw. Scripts resolve a shared DESIGN.md, export SVG and PNG, and perform mechanical checks. Each engine retains its native capabilities.

## Consequences

The install name and workspace path change. Existing scenes, numeric font IDs and partial designs remain usable. A project can select a built-in profile and override semantic colors without maintaining a second theme. Pele can reflow on font or width changes. Review the exported result at its intended size. Publish SVG or PNG when other Mermaid renderers would change the design.
