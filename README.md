# Diagram Design

One agent skill for editable diagrams, styled from a shared DESIGN.md. Use **Pele** for Mermaid notation when the relationships determine the layout. Use **Excalidraw** when position, boundaries or annotations carry meaning. Keep the existing source format for edits.

[Skill](skills/diagram-design/SKILL.md) · [Examples](examples/README.md) · [Style settings](skills/diagram-design/references/design/styles.md) · [Excalidraw renderer](skills/diagram-design/references/README.md)

## Requirements

- Node.js 22.18 or later.
- Google Chrome or Chromium, for rendering. Set `CHROME_PATH` if it is not in a default location.

## Commands

```bash
npm install # installs the skill dependencies (a workspace) for development
npm test    # runs the test suite with node:test
```

## Usage

Run from the project root. Replace `<skill>` with `skills/diagram-design` in this repository or the installed folder.

### Pele

Write plain Mermaid in a `.mmd` file. This command renders locally with Pele 1.13.0, using Chrome to measure text and export both SVG and PNG beside the source.

```bash
node <skill>/scripts/render_pele.js examples/thumbnail-sequence/thumbnail-sequence.mmd --width 760
```

Use `--design path/to/DESIGN.md` to choose another design. The default maximum width for both exports is 760 px. Pele can reflow when width or font changes. The SVG carries its palette and background. Embed the export for a consistent look across Markdown hosts. Links and external images are disabled. See [Mermaid authoring](skills/diagram-design/references/pele/authoring.md).

### Excalidraw

The agent draws the editable scene directly using the guide for its diagram type. The scripts do the mechanical work.

```bash
# 1. Apply colors, fonts and corner radius from DESIGN.md to every element, by its role
node <skill>/scripts/restyle.js diagrams/login.excalidraw

# 2. Check structure, overlapping text and padding; exits with 1 and lists each problem
node <skill>/scripts/validate.js diagrams/login.excalidraw

# 3. Render a PNG to review and an SVG for documentation, written beside the file
node <skill>/references/render_excalidraw.js diagrams/login.excalidraw
```

- The `.excalidraw` file is the source of truth; later changes are edits to it. After changing `DESIGN.md`, run the
  three steps again.
- Each diagram type has a guide with its layout rules and checklists; see the types table in
  [`skills/diagram-design/SKILL.md`](skills/diagram-design/SKILL.md).
- Render options (`--output`, `--scale`, `--width`) are listed in
  [`skills/diagram-design/references/README.md`](skills/diagram-design/references/README.md).
- Styles come from `DESIGN.md`. `restyle.js` and `validate.js` use the file given with `--design`, else the project's
  `DESIGN.md` (or `docs/DESIGN.md`) next to the diagram, and the base design in
  [`skills/diagram-design/DESIGN.md`](skills/diagram-design/DESIGN.md) always applies underneath, so the file
  only overrides the tokens it defines.
- The example gallery is below; the full index is in [`examples/README.md`](examples/README.md).

## Visual styles

The skill chooses **Technical Minimal** when creating a new technical diagram without a requested style or a project `DESIGN.md` or `docs/DESIGN.md`. A requested style takes priority, followed by the project's design. With no design file the Excalidraw CLI keeps its original base design for compatibility. The Pele CLI defaults to Technical Minimal.

Select a profile with `--design` or add this section to your project's DESIGN.md for both engines. The file given explicitly wins, followed by DESIGN.md or docs/DESIGN.md next to the source. Pass the file explicitly when the diagram is nested elsewhere.

````markdown
## Diagrams

```yaml
profile: technical-minimal
```
````

The [shared color and font settings](skills/diagram-design/references/design/styles.md) override the profile. Pele adapts the palette and type of Infographic and Whiteboard. Use Excalidraw for hand-drawn lines or custom illustration.

| Profile | Publication context | Visual reference |
| --- | --- | --- |
| [Technical Minimal](skills/diagram-design/styles/technical-minimal/DESIGN.md) | Technical documentation, data models and decision flows. | [Library loans](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/technical-minimal/library.png) |
| [Infographic](skills/diagram-design/styles/infographic/DESIGN.md) | Illustrated explanations and presentations. | [Thumbnail service with Lucide](examples/thumbnail-service-lucide/thumbnail-service-lucide.png) |
| [Blueprint](skills/diagram-design/styles/blueprint/DESIGN.md) | Technical views suited to a dark canvas. | [Library loans on a dark canvas](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/blueprint/library.png) |
| [Whiteboard](skills/diagram-design/styles/whiteboard/DESIGN.md) | Teaching and annotated walkthroughs. | [Diagnosis and mitigation walkthrough](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/whiteboard/incident-mitigate.png) |

```powershell
$skill = 'skills/diagram-design'
$design = "$skill/styles/technical-minimal/DESIGN.md"
node "$skill/scripts/restyle.js" diagrams/login.excalidraw --design $design
node "$skill/scripts/validate.js" diagrams/login.excalidraw --design $design
```

The profile sets the appearance of each role. Plan phase bands, spacing and icon placement when drawing the diagram.

## Examples gallery

Each folder contains one editable source, its SVG and PNG exports, and an optional DESIGN.md.

| When does the app get a response? | Where does the queue live? |
| --- | --- |
| [![Pele sequence](examples/thumbnail-sequence/thumbnail-sequence.png)](examples/thumbnail-sequence/) | [![Excalidraw architecture](examples/thumbnail-architecture/thumbnail-architecture.png)](examples/thumbnail-architecture/) |
| Pele follows one successful upload through completion. | Excalidraw shows how the API and worker share a store. |

Both views use Technical Minimal and the same [sample application](docs/evaluations/diagram-skill/fixtures/architecture-source/README.md). The [before and after comparison](examples/thumbnail-comparison/) illustrates another design where the API returns a job ID.

Compare the same incident response decision in [Technical Minimal](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/technical-minimal/incident-mitigate.png), [Blueprint](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/blueprint/incident-mitigate.png), [Infographic](examples/incident-mitigation/incident-mitigation.png) and [Whiteboard](docs/evaluations/diagram-skill/style-profile-validation/second-delivery/whiteboard/incident-mitigate.png).


<details>
<summary>Recommended examples and editable sources</summary>

These examples follow the skill's engine selection. Use Pele for standard notation. Use Excalidraw when the layout, boundaries or annotations carry meaning. Start with the [PKCE approval sequence in Pele](examples/pkce-sequence/). The [detailed Excalidraw scene](examples/oauth-pkce/) illustrates participant groups, annotations and alternate paths.

| Preview | Example | Diagram type | Style | Editable source | SVG |
| --- | --- | --- | --- | --- | --- |
| [![A queued thumbnail job](examples/thumbnail-sequence/thumbnail-sequence.png)](examples/thumbnail-sequence/) | [thumbnail-sequence](examples/thumbnail-sequence/) | Sequence | Technical Minimal | [Pele](examples/thumbnail-sequence/thumbnail-sequence.mmd) | [SVG](examples/thumbnail-sequence/thumbnail-sequence.svg) |
| [![Shared storage for thumbnail jobs](examples/thumbnail-architecture/thumbnail-architecture.png)](examples/thumbnail-architecture/) | [thumbnail-architecture](examples/thumbnail-architecture/) | Architecture | Technical Minimal | [Excalidraw](examples/thumbnail-architecture/thumbnail-architecture.excalidraw) | [SVG](examples/thumbnail-architecture/thumbnail-architecture.svg) |
| [![When can the client continue?](examples/thumbnail-comparison/thumbnail-comparison.png)](examples/thumbnail-comparison/) | [thumbnail-comparison](examples/thumbnail-comparison/) | Comparison | Technical Minimal | [Excalidraw](examples/thumbnail-comparison/thumbnail-comparison.excalidraw) | [SVG](examples/thumbnail-comparison/thumbnail-comparison.svg) |
| [![Thumbnail service architecture with Lucide icons](examples/thumbnail-service-lucide/thumbnail-service-lucide.png)](examples/thumbnail-service-lucide/) | [thumbnail-service-lucide](examples/thumbnail-service-lucide/) | Architecture with icons | Infographic | [Excalidraw](examples/thumbnail-service-lucide/thumbnail-service-lucide.excalidraw) | [SVG](examples/thumbnail-service-lucide/thumbnail-service-lucide.svg) |
| [![Authorization with PKCE](examples/pkce-sequence/pkce-sequence.png)](examples/pkce-sequence/) | [pkce-sequence](examples/pkce-sequence/) | Sequence | Technical Minimal | [Pele](examples/pkce-sequence/pkce-sequence.mmd) | [SVG](examples/pkce-sequence/pkce-sequence.svg) |
| [![Fulfillment and cancellation](examples/order-states/order-states.png)](examples/order-states/) | [order-states](examples/order-states/) | State | Technical Minimal | [Pele](examples/order-states/order-states.mmd) | [SVG](examples/order-states/order-states.svg) |
| [![Returns for individual copies](examples/library-loans/library-loans.png)](examples/library-loans/) | [library-loans](examples/library-loans/) | Data model | Blueprint | [Pele](examples/library-loans/library-loans.mmd) | [SVG](examples/library-loans/library-loans.svg) |
| [![Deployment gates](examples/release-flow/release-flow.png)](examples/release-flow/) | [release-flow](examples/release-flow/) | Decision flow | Technical Minimal | [Pele](examples/release-flow/release-flow.mmd) | [SVG](examples/release-flow/release-flow.svg) |
| [![Web application architecture](examples/web-app-architecture/web-app-architecture.png)](examples/web-app-architecture/) | [web-app-architecture](examples/web-app-architecture/) | Architecture | Blueprint (full restyle) | [Excalidraw](examples/web-app-architecture/web-app-architecture.excalidraw) | [SVG](examples/web-app-architecture/web-app-architecture.svg) |
| [![RAG concept diagram](examples/concept-rag/concept-rag.png)](examples/concept-rag/) | [concept-rag](examples/concept-rag/) | Concept | Whiteboard (full restyle) | [Excalidraw](examples/concept-rag/concept-rag.excalidraw) | [SVG](examples/concept-rag/concept-rag.svg) |
| [![Rollback or alternative mitigation](examples/incident-mitigation/incident-mitigation.png)](examples/incident-mitigation/) | [incident-mitigation](examples/incident-mitigation/) | Decision flow | Infographic | [Excalidraw](examples/incident-mitigation/incident-mitigation.excalidraw) | [SVG](examples/incident-mitigation/incident-mitigation.svg) |

</details>

<details>
<summary>Excalidraw guide references</summary>

Use these scenes alongside the Excalidraw guides when editing existing diagrams or controlling placement. They also show variations such as the full and reduced shop data models.

| Preview | Example | Diagram type | Style | Editable source | SVG |
| --- | --- | --- | --- | --- | --- |
| [![OAuth 2.0 with PKCE](examples/oauth-pkce/oauth-pkce.png)](examples/oauth-pkce/) | [oauth-pkce](examples/oauth-pkce/) | Sequence | Base | [Excalidraw](examples/oauth-pkce/oauth-pkce.excalidraw) | [SVG](examples/oauth-pkce/oauth-pkce.svg) |
| [![Card payment with webhook and 3-D Secure](examples/card-payment/card-payment.png)](examples/card-payment/) | [card-payment](examples/card-payment/) | Sequence | Base | [Excalidraw](examples/card-payment/card-payment.excalidraw) | [SVG](examples/card-payment/card-payment.svg) |
| [![Online order life cycle](examples/order-lifecycle/order-lifecycle.png)](examples/order-lifecycle/) | [order-lifecycle](examples/order-lifecycle/) | State | Base | [Excalidraw](examples/order-lifecycle/order-lifecycle.excalidraw) | [SVG](examples/order-lifecycle/order-lifecycle.svg) |
| [![Online shop data model](examples/online-shop-data-model/online-shop-data-model.png)](examples/online-shop-data-model/) | [online-shop-data-model](examples/online-shop-data-model/) | Data model | Base | [Excalidraw](examples/online-shop-data-model/online-shop-data-model.excalidraw) | [SVG](examples/online-shop-data-model/online-shop-data-model.svg) |
| [![Online shop data model (reduced)](examples/online-shop-reduced/online-shop-reduced.png)](examples/online-shop-reduced/) | [online-shop-reduced](examples/online-shop-reduced/) | Data model | Base | [Excalidraw](examples/online-shop-reduced/online-shop-reduced.excalidraw) | [SVG](examples/online-shop-reduced/online-shop-reduced.svg) |
| [![CI/CD pipeline](examples/ci-cd-pipeline/ci-cd-pipeline.png)](examples/ci-cd-pipeline/) | [ci-cd-pipeline](examples/ci-cd-pipeline/) | Decision flow | Corporate grey (partial: colors and font) | [Excalidraw](examples/ci-cd-pipeline/ci-cd-pipeline.excalidraw) | [SVG](examples/ci-cd-pipeline/ci-cd-pipeline.svg) |
| [![Web application architecture with icons](examples/web-app-icons/web-app-icons.png)](examples/web-app-icons/) | [web-app-icons](examples/web-app-icons/) | Architecture with icons | Base | [Excalidraw](examples/web-app-icons/web-app-icons.excalidraw) | [SVG](examples/web-app-icons/web-app-icons.svg) |

</details>

### How a project style overrides the base

The base design in [`skills/diagram-design/DESIGN.md`](skills/diagram-design/DESIGN.md) always applies. A
`DESIGN.md` in the example folder (or the one passed with `--design`) overrides it token by token, so it only needs to
define what changes. The diagram file does not change: restyling it recolors every element through its role.

- Base style, no `DESIGN.md`: [oauth-pkce](examples/oauth-pkce/), [card-payment](examples/card-payment/),
  [order-lifecycle](examples/order-lifecycle/), [online-shop-data-model](examples/online-shop-data-model/) and
  [online-shop-reduced](examples/online-shop-reduced/) and [web-app-icons](examples/web-app-icons/).
- Complete override, which replaces the palette, font, corner radius, roughness and canvas background (roles it does not redefine come from the base): [concept-rag](examples/concept-rag/DESIGN.md) (whiteboard) and [web-app-architecture](examples/web-app-architecture/DESIGN.md) (blueprint).
- Partial override, which changes only the colors and the font and inherits everything else: [ci-cd-pipeline](examples/ci-cd-pipeline/DESIGN.md) (corporate grey).

## Install the skill

**Migration from `excalidraw-diagram`.** Install `diagram-design` and update explicit skill invocations and script paths. Retire the old installation after preserving local customizations. Existing Excalidraw files and designs need no conversion. The repository name stays the same. See the [v0.2.0 migration notes](docs/releases/v0.2.0.md).

Install it with the [`skills`](https://github.com/vercel-labs/skills) CLI. Run it in your project to install the skill
there, or add `-g` to make it available in every project:

```bash
npx skills add alexmarco/excalidraw-design-diagrams --skill diagram-design -a claude-code
npx skills add alexmarco/excalidraw-design-diagrams --skill diagram-design -a claude-code -g
```

On Windows, add `--copy` if creating symlinks is not allowed. The CLI copies only the `skills/diagram-design/`
folder, to `.claude/skills/diagram-design/` in the project (or `~/.claude/skills/diagram-design/` with `-g`).

First run: install the skill's dependencies once, in the installed folder.

```bash
cd .claude/skills/diagram-design
npm install --omit=dev
```

If you skip it, the scripts print this command with the exact folder. To update, run `npx skills update`, then
`npm install --omit=dev` again if `package.json` changed.

## Install the skill manually

Copy the `skills/diagram-design/` folder to `.claude/skills/diagram-design/` in your project (or
`~/.claude/skills/diagram-design` for every project), run `npm install --omit=dev` inside the copy, and start a new
Claude Code session to check that the skill is listed.

## Development workflow

GitHub Actions runs `npm ci` and `npm test` for pull requests targeting `main` or `develop`, and for pushes to those
branches. Branch protection must require the `test` job before merging.

When changing a diagram guide, have an agent draw a diagram using that guide and review it against the guide's
communication and visual checklists. Include the diagram or the validation evidence with the change so reviewers can
verify the guide in practice.

## Working rules

- Develop test-first: write a failing test, then the minimal code that passes it, one slice at a time.
- Ask before adding any new dependency, and explain why it is needed. The runtime dependencies `@excalidraw/utils`, `esbuild`, `pele` and `yaml` are pinned to exact versions.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages, one logical change per commit.
- Follow GitFlow: branch `feature/*` and `bugfix/*` from `develop`, branch `hotfix/*` from `main`, and never commit
  directly to `main`.

Architecture decisions are recorded in [`docs/adr/`](docs/adr/).
