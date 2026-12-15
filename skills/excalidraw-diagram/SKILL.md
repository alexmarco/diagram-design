---
name: excalidraw-diagram
description: Draw Excalidraw diagrams that explain flows and architectures, such as sequence diagrams, styled from DESIGN.md and rendered to PNG and SVG. Use when creating, editing, restyling or reviewing an .excalidraw file.
---

# Excalidraw Diagram

You write the `.excalidraw` file yourself: the geometry, and a role on every element. The scripts do the mechanical parts: apply the design, check the file, and render it so you can see it. `<skill>` is this skill's directory; run the commands from the project root.

First run: if a script reports missing dependencies, run the `npm install --omit=dev --prefix "<skill>"` command it prints, then repeat the step.

## Workflow

1. Pick the diagram type below and read its full guide. [Choose a design](#choosing-a-design) before drawing. Opening the guide's example is optional, for reference.
2. Draw the file following the guide. For new or changed connections, read [connector geometry](references/json-schema.md#connector-geometry). Done when every element has a `customData.role`.
3. Apply the design: `node <skill>/scripts/restyle.js diagram.excalidraw` (add `--design path/to/DESIGN.md` for a style outside the project). It sets colors, fonts, roughness and corner radius from each element's role and keeps geometry and text. It also sets the canvas background from the design.
4. Validate: `node <skill>/scripts/validate.js diagram.excalidraw` (with the same `--design` if you used it). Done when it prints `No problems found.`
5. Render: `node <skill>/references/render_excalidraw.js diagram.excalidraw` writes a PNG and an SVG beside the file. Open the PNG and go through the guide's checklists. Fix and repeat from step 3 until every item passes. If rendering fails, see [references/README.md](references/README.md).

The `.excalidraw` file is the source of truth: later changes are edits to it. After changing `DESIGN.md`, run steps 3 to 5 again.

## Diagram types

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

Pass the chosen file with `--design` to both `restyle.js` and `validate.js`. For an existing diagram, follow the edit or restyle request and its existing design. The CLI fallback for a file with neither an explicit nor a project design is the skill's base `DESIGN.md`.

For a project-wide choice, copy the profile to the project's `DESIGN.md` and incorporate any project overrides there. Restyling preserves existing layout and embedded icon colors.

## Design rules

- Every element has a role; its look comes from that role's tokens in the design file, never from hand-picked values. The base `<skill>/DESIGN.md` always applies; the file passed with `--design`, else the project's `DESIGN.md` (or `docs/DESIGN.md`) next to the diagram, overrides it token by token, so it may define only what changes.
- Verify names, endpoints and formats against the real source before drawing a technical diagram; when there is no real source, label the diagram as illustrative.
- Lay out nodes and connectors before placing annotations. Keep the main path straight and use only the bends needed by branches or retries. When text conflicts with a clean connection, move the annotations, shorten them without losing meaning, or put them in a keyed note; preserve process semantics and manual edits. A connector should not detour merely to make room for a free text block.
- Keep labels short enough to read at the rendered size.
