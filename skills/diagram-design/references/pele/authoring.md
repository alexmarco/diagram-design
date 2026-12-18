# Pele authoring

Use a plain UTF-8 Mermaid file without a Markdown fence. Preserve the source when changing appearance. Put a short title in front matter when the surrounding document does not supply one.

```mermaid
sequenceDiagram
    participant App
    participant API
    participant Worker
    App->>API: Submit job
    API-->>App: Job ID
    Worker->>API: Claim job
    API-->>Worker: Job data
```

- Order participants explicitly. Use dashed replies, brief verbs, and conditional frames only where the distinction matters.
- Use `stateDiagram-v2` for one entity over time. Label events and exits. For `erDiagram`, check both cardinalities, nullable fields and composite keys against the schema.
- For a flowchart choose LR for a short wide path and TB for a narrow column. Label both decision branches. Use `architecture-beta` groups and connection sides for simple boundaries. Use `block` for a regular grid.
- Avoid fixed colors in `classDef`, `style`, `rect` and `box`. They can override the shared palette. Preserve explicit styling in existing source unless asked to change it.
- Run `node <skill>/scripts/render_pele.js path/to/view.mmd --width 760 --design path/to/DESIGN.md`. Omit the design flag for adjacent project settings. The command renders locally with links and external images disabled. Read syntax errors against the source. A recognized type alone does not establish validity.
- Check wrapping and arrow labels at the intended width. A static SVG scales after export. Render again for another layout width or font. Use the SVG or PNG when a host's built-in Mermaid renderer would change the design.

See [Pele compatibility](https://pele.run/compatibility) for the full type list and syntax differences.
