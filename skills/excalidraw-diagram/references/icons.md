# Icons in Diagrams

Use this guide when icons would help the reader of an architecture or concept diagram: a technology recognized at a glance (PostgreSQL, Redis, nginx) or kinds of component told apart (server, worker, browser). Icons come from two sets, fetched on demand and embedded in the `.excalidraw` file: Lucide for generic components and Simple Icons for named technologies. Draw the diagram itself with its own guide, such as [architecture.md](architecture.md), and add the icons on top. The reference result is [`examples/web-app-icons/`](https://github.com/alexmarco/excalidraw-design-diagrams/tree/main/examples/web-app-icons/); its PNG shows the intended result, and this guide is enough to draw without opening it. How `image` elements and `files` look in the JSON is in [json-schema.md](json-schema.md#images-and-files).

## When to use icons

Icons are optional. Add them when each one answers a question the label alone does not: which technology is this, or what kind of component is this. A diagram that reads well from its labels stays without icons.

- Put an icon on every component of the diagram, or on none; a mix reads as "the iconless ones are less important".
- Icons mark components. An Infographic header may also use one emblem from the same family to introduce the subject. Arrows, zones and notes stay without icons.
- One icon per component. The label always stays, because the icon alone is not read.

## Workflow

`<skill>` is the skill directory. Each step ends when its check passes.

1. **Choose the icons.** For each component pick a set and a name: Simple Icons for a named technology (`postgresql`, `redis`, `nginx`), Lucide for a generic component (`server`, `globe`, `cog`, `database`). Names are the lowercase slugs shown on lucide.dev/icons and simpleicons.org; a slug can differ from the common name (Kafka is `apachekafka`, Node.js is `nodedotjs`), so look the technology up on the site. Done when every component has one set and one name, or the diagram has no icons.
2. **Fetch them:** `node <skill>/scripts/fetch_icons.js lucide globe server cog`, and the same for `simple-icons`. It prints the path of each SVG. The first use of an icon needs network access; after that it is read from the cache. A `404` means the name does not exist in the pinned version: pick another icon. Done when every name has a path.
3. **Draw the diagram** following its own guide, leaving the icon tile free ([Placement](#placement)).
4. **Embed each icon** in the throwaway drawing script. `embedIcon` returns the `files` entry and the `image` element; storing the entry under its `fileId` keeps one copy per distinct icon, however many elements use it.

   ```js
   import { readFileSync } from 'node:fs';
   // The script lives outside the project, so import with absolute file URLs, e.g. file:///C:/projects/repo/skills/excalidraw-diagram/scripts/...
   import { embedIcon } from 'file:///<skill>/scripts/icon_embed.js';
   import { fetchIcons, iconCacheDirectory } from 'file:///<skill>/scripts/icon_cache.js';
   import { resolveDesign } from 'file:///<skill>/scripts/resolve_design.js';

   const lineColor = resolveDesign().components.structure.strokeColor; // pass { projectDir } when the diagram has its own DESIGN.md
   // Returns the cached path of each icon (downloading it first if needed), so step 2 is optional here.
   const [svgPath] = await fetchIcons({ set: 'lucide', names: ['server'], cacheDirectory: iconCacheDirectory() });
   const { fileId, file, element } = embedIcon({
     svgText: readFileSync(svgPath, 'utf8'),
     id: 'api-icon', x: tileX + 8, y: tileY + 8, size: 32, // x and y: top-left corner of the icon
     color: lineColor, // Lucide only
   });
   document.files[fileId] = file;
   elements.push(element); // already complete; add the box's `groupIds` to it
   ```

   Done when `document.files` has one entry per distinct icon and every `image` has an explicit width and height.
5. **Apply the design, validate, render and review** as the diagram's own guide says, then go through both checklists below. `restyle.js` leaves images as they are, so the icon colors do not follow a later change of `DESIGN.md`: run the drawing script again after changing it.

## Placement

All sizes are in pixels.

- **Tile:** a 48 × 48 rounded rectangle inside the component box, 16 from its left edge and 12 from its top. The base `label-background` is white. When a profile uses a dark backing, embed generic icons with a light stroke, or give the tile a light fill through the diagram's design. Use a light tile for unmodified dark brand marks.
- **Icon:** 32 × 32, centered on the tile (8 from each side).
- **Component box:** 280 × 72, wider than the 220 of the plain architecture guide. The name and the descriptor stay centered in the box, so the name has at most 12 characters (20 px) and the descriptor at most 16 (15 px); shorter text avoids the tile.
- **Texts:** as in the architecture guide, the name is at the box's top + 12 and the descriptor at its top + 41, both `BOX_W − 10` wide and starting 5 from the box's left edge. A longer name does not fit: shorten it and let the descriptor carry the detail.
- **Group:** the box, its tile, its icon and its two texts share one `groupIds` entry.
- **Order:** array order is z-order: zones, arrows, boxes, tiles, icons, then all texts.
- **Zone labels:** a bent arrow that drops into the first column runs vertically through that column's center, 140 from the zone's left padding edge. Keep the labels of zones with such an arrow to 12 characters or fewer so the arrow does not cross them.
- **Color:** Lucide draws with `currentColor`, which renders black unless you pass `color`. Use the resolved `structure` stroke on the light tile. In Infographic cards, use a contrasting role such as `subtitle` on a light card or `text-on-dark` on a dark one. Simple Icons are black, which suits the white tile; do not pass `color` for them (`embedIcon` refuses it).
- **Size:** use one size for icons in equivalent components. An Infographic header emblem or an icon in a smaller card may use its own size. Check its proportions and clearance at the intended reading width.

## Licences

- **Lucide** is ISC. Each SVG starts with a licence comment; `embedIcon` keeps it inside the embedded file. Do not strip it.
- **Simple Icons** is CC0, but the marks belong to their brands. Show a brand mark unmodified (no recolor, crop or distortion) and only to identify that technology. Do not use one to suggest endorsement. Where a brand publishes guidelines, check them.
- **Credit line:** 24 under the last zone, one line (role `body`, 14): `Icons: Lucide (ISC), Simple Icons (CC0). Brand marks identify the technology and belong to their owners.`
- **The repository:** never save icon files in the project; only the copies embedded in a `.excalidraw` file belong there. The cache is outside the repository, in the user's cache folder; set `EXCALIDRAW_ICON_CACHE` to move it.
- AWS architecture icons are out of scope.

## Communication checklist

- [ ] Each icon identifies a technology or a kind of component; none is decoration.
- [ ] Every component has a label and an icon, or the diagram has no icons.
- [ ] Brand marks sit only on the technology they belong to.
- [ ] The credit line is present when the diagram has icons.

## Visual checklist

`validate.js` checks that each `image` points to an entry of `files`; this list covers the rest.

- [ ] Every icon is visible and not clipped, with its true proportions, not stretched.
- [ ] Each icon sits fully on its white tile, and the tile fully inside its box.
- [ ] No label touches or crosses a tile.
- [ ] Equivalent components use the same icon size and placement.
- [ ] Lucide icons contrast with the surrounding fill. Brand marks retain their source appearance.
- [ ] The icons are readable at the rendered size.
- [ ] The diagram's own checklists still pass.
