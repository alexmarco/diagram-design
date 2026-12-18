---
name: diagram-design
description: Create, edit, restyle or review diagrams and visual explanations from text, code or existing files. Use for Mermaid (.mmd) with Pele, editable Excalidraw scenes, architecture, sequence, state, data models, workflows and free-form comparisons. Apply DESIGN.md and export SVG and PNG.
---

# Diagram Design

Identify the question the reader should be able to answer, the audience and the publication width. Use technical documentation at 760 px as a starting point if unspecified. Verify facts against the source. Ask only if a missing fact changes the answer materially.

## Choose the source

1. Honor the requested format and notation. For edits, keep the existing source and unrelated manual work. For audits, report findings without writing files. A restyle preserves content and manual geometry. Recompose only for a redesign or a new drawing.
2. Does placement carry meaning? Choose **Excalidraw** for precise boundaries, fixed lanes or ports, aligned comparisons, annotated explanations, illustrated architecture or free positioning.
3. Otherwise prefer **Pele** when standard Mermaid notation communicates the relationships. Good fits include sequences, states, ER, classes, timelines, Git, Gantt, decision trees and simple architectures. Use groups, orientation and connection sides where sufficient.
4. If automatic placement obscures the message, try one simple adjustment. For a new diagram with no required format, switch to Excalidraw if needed. Avoid dummy nodes or invented edges. For a constrained format, explain the limitation.

For example, show when a worker acknowledges a job with a Pele sequence. Show which boundaries the job crosses and where the queue lives with an Excalidraw architecture. For an existing .excalidraw sequence, stay in Excalidraw.

Select the [design](#choosing-a-design) first. Consult [composition patterns](references/design/composition.md) for a new layout or redesign. Read only the chosen engine's guidance. `<skill>` means this directory. Run commands from the project root.

First run: if a script reports missing dependencies, run the `npm install --omit=dev --prefix "<skill>"` command it prints, then repeat the step.

## Pele

Follow [Mermaid authoring](references/pele/authoring.md). Write the editable `.mmd` directly. Run `node <skill>/scripts/render_pele.js diagram.mmd --width 760` with the selected design. Adjust width to the publication context. Publish the exported SVG or PNG for visual fidelity. If only Mermaid text was requested, deliver the source.

## Excalidraw

Write the geometry and roles directly. Scripts apply the design, check the file and render it for review. Use the guides below for notation and proven arrangements. Treat their example grids, sizes and note counts as starting points when composing a new view.

1. Pick the diagram type below and read its full guide. [Choose a design](#choosing-a-design) before drawing. Opening the guide's example is optional, for reference.
2. Draw or edit the file following the guide. For new or changed connections, read [connector geometry](references/json-schema.md#connector-geometry). Give new elements a `customData.role`.
3. For a new scene or a requested whole-scene restyle, run `node <skill>/scripts/restyle.js diagram.excalidraw` (add `--design path/to/DESIGN.md` for a style outside the project). It sets colors, fonts, roughness and corner radius by role and applies the canvas background. During a targeted edit, style only the affected elements using peers of the same role as a reference. Check that unrelated elements and canvas settings still match the original.
4. Validate: `node <skill>/scripts/validate.js diagram.excalidraw` (with the same `--design` if you used it). Fix problems introduced by the change and report unrelated pre-existing issues separately.
5. Render: `node <skill>/references/render_excalidraw.js diagram.excalidraw` writes a PNG and an SVG beside the file. Check the PNG against the guide and the shared review below. If rendering fails, see [references/README.md](references/README.md).

The `.excalidraw` file is the source of truth: later changes are edits to it. After changing `DESIGN.md`, run steps 3 to 5 again.

## Diagram types

These are Excalidraw guides. For Pele use the Mermaid guidance above.

| Type | Use it for | Guide |
| --- | --- | --- |
| Sequence | Messages between participants over time: API calls, login flows, retries | [references/sequence.md](references/sequence.md) |
| Concept | How an idea or pipeline works, in grouped stages: RAG, a build pipeline | [references/concept.md](references/concept.md) |
| Architecture | Components and connections of a system: services, queues, databases, grouped by layer | [references/architecture.md](references/architecture.md) |
| Data model | Tables, keys and relationships with cardinalities: database schemas, entity-relationship diagrams | [references/data-model.md](references/data-model.md) |
| State | The life cycle of one thing: states, transitions with events and guards | [references/state.md](references/state.md) |
| Decision flow | Steps with choices: pipelines, approvals, retry and error paths | [references/flow.md](references/flow.md) |
| Icons (add-on) | Lucide and Simple Icons on the components of an architecture or concept diagram, when they help identify them | [references/icons.md](references/icons.md) |

For a type without a guide, draw with [references/element-templates.md](references/element-templates.md) and [references/json-schema.md](references/json-schema.md), and keep the same workflow.

## Visual styles

- [Technical Minimal](styles/technical-minimal/DESIGN.md) suits technical documentation, data models and decision flows. Use a straight main route, aligned labels and pale zones for related elements.
- [Infographic](styles/infographic/DESIGN.md) suits illustrated explanations and presentations. Lead with the main message and use phase numbers or existing icons where they help readers follow the story.
- [Blueprint](styles/blueprint/DESIGN.md) suits technical views on a dark canvas. Use straight relationships, precise ports and a clear distinction between technical emphasis and decisions.
- [Whiteboard](styles/whiteboard/DESIGN.md) suits teaching and walkthroughs. Use short labels, brief notes and hand-drawn accents with a purpose.

### Choosing a design

1. Use the requested style or design file if the user specifies one. For a named profile, select its `DESIGN.md`.
2. Otherwise use the project's `DESIGN.md` or `docs/DESIGN.md`, checking for `DESIGN.md` first. If the diagram is saved in a different directory from the project root, pass the project design explicitly.
3. Otherwise, when creating a new technical diagram, use [Technical Minimal](styles/technical-minimal/DESIGN.md) as the default. Use its composition guidance while drawing.

Pass the chosen file with `--design` to `restyle.js` and `validate.js` or to `render_pele.js`. For an existing diagram, follow the edit or restyle request and its existing design. The CLI fallback without an explicit or project design is the base for Excalidraw and Technical Minimal for Pele.

The selected design overrides its profile and the base token by token. For project customization see [shared tokens](references/design/styles.md). Excalidraw preserves layout and embedded icon colors. Pele adapts the palette and type, with automatic spacing and straight strokes even for Whiteboard.

## Design rules

- Give each new Excalidraw element a role. Keep colors in the design. Avoid hard-coded fills in Mermaid. Use a single focal accent and label significant states independently of color.
- Verify names, endpoints and formats against the real source before drawing a technical diagram; when there is no real source, label the diagram as illustrative.
- Lay out nodes and connectors before placing annotations. Keep the main path straight and use only the bends needed by branches or retries. When text conflicts with a clean connection, move the annotations, shorten them without losing meaning, or put them in a keyed note; preserve process semantics and manual edits. A connector should not detour merely to make room for a free text block.
- Keep labels short enough to read at the rendered size.

## Review and deliver

Inspect the overview, then the actual publication size. Can the reader find the entry point and the main relationship in five seconds? Trace each required path against the source. Check contrast, background, clipping, crossings, endpoints and annotation ownership. Fix concrete defects and re-render. Stop when ready. If a constraint blocks a fix, report it.

Deliver one editable source per view with SVG and PNG unless requested otherwise. Include any custom design needed to reproduce the result. Never maintain a second editable copy in another format unless requested.
