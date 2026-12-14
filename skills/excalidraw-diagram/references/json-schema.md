# Excalidraw JSON Structure

## Document

```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://excalidraw.com",
  "elements": [],
  "appState": {
    "viewBackgroundColor": "#ffffff",
    "gridSize": 20
  },
  "files": {}
}
```

An element has a unique string `id`, a `type`, position (`x`, `y`), size (`width`, `height`), style properties, a `seed`, and in this skill a role in `customData.role`. Preserve per-element IDs and binding references when editing a diagram. Array order is drawing order: later elements are drawn on top.

## Common element types

- `rectangle`: process, action, or component
- `ellipse`: entry, exit, or external system
- `diamond`: decision or condition
- `arrow`: directed relationship
- `line`: structural or non-directed connection
- `text`: label or annotation
- `image`: an embedded picture, such as an icon. See [Images and files](#images-and-files).
- `frame`: Excalidraw's own grouping frame. The `alt` and `opt` frames of a sequence diagram are rectangles with the `frame` role instead.

## Text

Text elements use `text` and `originalText`, `fontSize`, `fontFamily`, `textAlign`, `verticalAlign`, and optionally `containerId`. Keep `text` limited to visible words. `fontFamily` takes 1, 2, 3 or 5 to 10; 5 (Excalifont) is the skill's default and `restyle.js` sets it from `DESIGN.md`.

## Images and files

An `image` element does not hold the picture. It points with `fileId` to an entry of the document's top-level `files` map, which holds the picture as a data URL. Several `image` elements may share one entry, so each distinct picture is stored once.

```json
{
  "elements": [
    { "type": "image", "id": "db-icon", "x": 0, "y": 0, "width": 48, "height": 48,
      "status": "saved", "fileId": "icon-0123456789ab", "scale": [1, 1], "...": "common element fields" }
  ],
  "files": {
    "icon-0123456789ab": {
      "mimeType": "image/svg+xml",
      "id": "icon-0123456789ab",
      "dataURL": "data:image/svg+xml;base64,PHN2Zy4uLg==",
      "created": 1700000000000
    }
  }
}
```

- `status` is `saved`; `scale` is `[1, 1]`; `width` and `height` are explicit and keep the picture's aspect ratio, because the picture is stretched to the element box.
- An SVG must declare its own `width` and `height`; without them a renderer draws it at 300 x 150.
- An `image` needs no `customData.role`, and `restyle.js` leaves it as it is: its colors are fixed when it is embedded. `validate.js` only checks that its `fileId` is in `files`.
- Do not write these entries by hand: `embedIcon` in [icons.md](icons.md) builds them.

## Lines and bindings

Line and arrow `points` are `[x, y]` coordinates relative to the element's `x` and `y`. An arrow can bind to shapes with `startBinding` and `endBinding`:

```json
{
  "elementId": "shape-id",
  "focus": 0,
  "gap": 2
}
```

Use `startArrowhead` and `endArrowhead` to select the arrow direction and style. A rounded rectangle specifies `"roundness": { "type": 3, "value": 8 }`, where `value` is the corner radius; `null` keeps the corners sharp. `roughness` takes 0, 1 or 2.

## Connector geometry

For every new or changed connector, calculate its endpoints on the actual shape boundary, not just its bounding box. For an unrotated shape at `(x, y)` with size `(width, height)`, the four face centers of a rectangle and the four vertices of a diamond are `(x + width / 2, y)`, `(x + width, y + height / 2)`, `(x + width / 2, y + height)`, and `(x, y + height / 2)`. A diamond's bounding-box corners are outside the diamond. Ellipses meet their box only at those four face centers; an off-center attachment needs the ellipse boundary, not the box edge.

An arrow's first and last point are local coordinates: add the arrow's `x` and `y` to obtain the absolute endpoints. Check them against the chosen source and target ports. For bent paths, align the first and last segments with those ports; derive `width` and `height` from the point extents, including negative coordinates. Bindings identify the nodes and list the arrow in both nodes' `boundElements`; `focus` and `gap` metadata alone do not prove that a drawn endpoint touches its target.

Render and inspect each changed junction at high zoom as well as the publication size. Done when the tip meets the outline without entering the fill, leaving a visible gap, or missing the selected diamond vertex. If the export shifts a junction, correct the endpoint and its binding together and render again; a successful structural validation is not a visual endpoint check. When editing, preserve unrelated existing geometry and manual notes.
