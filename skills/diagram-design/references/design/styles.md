# Shared diagram styles

The explicit `--design` file wins over the adjacent `DESIGN.md`, then `docs/DESIGN.md`. Pass the project file explicitly for nested paths. The selected file overrides its named profile, which inherits the base. Choose from `technical-minimal`, `blueprint`, `infographic` and `whiteboard`.

In a project's DESIGN.md the Diagrams section alone can select a profile. Add only the front matter colors you want to change. Merge them into existing front matter if present.

````markdown
---
colors:
  accent: "#00574f"
  muted: "#405963"
---

## Diagrams

```yaml
profile: technical-minimal
fontFamily: sans-serif
cornerRadius: 8
```
````

Use six-digit hex colors. Use `background` for the canvas, `foreground` for normal text, `muted` for secondary text, `surface` for nodes, `border` for outlines and `accent` for emphasis. Reserve `success`, `warning` and `danger` for meaningful states. Color use depends on the notation. Pele uses the shared palette for elements such as nodes and connectors. Charts use eight distinct category colors across profiles.

Choose `sans-serif`, `monospace` or `handwritten`, or keep an existing numeric Excalidraw font. Pele uses local font stacks. Whiteboard adapts the lettering and palette, Infographic adapts the emphasis. Use Excalidraw for drawn strokes, precise annotations or placed pictograms. Check label fit and contrast after changes.

Advanced Excalidraw overrides can still use the [base roles](../../DESIGN.md). A project file without a profile inherits those base values to preserve existing designs.
