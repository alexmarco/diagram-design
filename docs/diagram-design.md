# Designing publication-ready diagrams

This document records the agreed product direction. The [README](../README.md) describes the current tools, and the [glossary](../GLOSSARY.md) defines the terms used here. The numbered decisions describe the target experience. The final review weights remain open to evidence from visual comparisons.

## What readers should get

**01. Publication quality.** Aim for the standard of a specialist in technical communication. Readers should be able to use the diagram in its intended setting without manual design corrections.

**02. Audience.** Adapt the vocabulary, examples, and depth to the reader. Assume a technical audience when the request and source give no other indication.

**03. Editability.** Keep Excalidraw elements and connections editable. Keep Mermaid text as the source for Pele. A hand-drawn appearance is one visual choice among several.

**04. Publication context.** Design for the actual viewing conditions. Default to technical documentation. A narrow article, a projected slide, and a zoomable canvas may need different compositions.

**05. Creative freedom.** Treat accuracy, legibility, explicit constraints, and visual consistency as requirements. Let the agent choose the arrangement that best explains the subject.

## How the diagram should read

**06. First impression.** In a five-second test, ask readers what the diagram explains, how it is organized, and where they would start. Record their answers as qualitative evidence.

**07. Visual hierarchy.** Lead with the main message, then the relationships, then supporting details. In a network with several equally important paths, emphasize the key relationships without inventing a dominant path.

**08. Complex subjects.** When a single view becomes hard to read, provide an overview and clearly related detail views. Preserve required branches, exceptions, and data across the set.

**09. Graphic resources.** Use icons, logos, editable illustrations, examples, comparisons, and detail views when they help readers identify or understand something.

**10. Space.** Prefer a balanced composition within the available space. Keep gaps that separate ideas or clarify connections. Reclaim space that forces important labels to shrink.

**11. Character.** Give everyday diagrams a recognizable professional identity. Explore more expressive compositions for editorial, educational, or creative work.

## Choosing a visual style

**12. Scope of a style.** Define typography, palette, linework, shapes, spacing, proportions, icons, annotations, and composition principles. Show the direction with reference examples. Apply appearance mechanically where possible. Use composition guidance when creating or redesigning a diagram.

**13. Candidate families.** The original exploration covered seven directions. The bundled profiles are Technical Minimal, Blueprint, Infographic and Whiteboard.

| Candidate         | What to investigate                                                              |
| ----------------- | -------------------------------------------------------------------------------- |
| Technical Minimal | Can restrained color and precise alignment keep dense material readable?         |
| Editorial         | Can headings and nearby explanations guide a reader through an article?          |
| Blueprint         | Can a dark canvas and precise linework clarify infrastructure boundaries?        |
| Whiteboard        | Can hand-drawn marks support teaching while keeping small labels clear?          |
| Corporate         | Can a restrained palette carry a consistent identity across business documents?  |
| Isometric         | Does spatial depth clarify structure enough to justify the effort of editing it? |
| Infographic       | Can illustration and visual storytelling explain the mechanism accurately?       |

**14. Selection.** Follow explicit instructions first, then project identity, existing diagrams, audience and purpose in the publication context, and finally the default style. Explain consequential choices briefly. Keep the design file precedence defined in [ADR 0001](adr/0001-excalidraw-file-as-source-of-truth.md).

For a new technical diagram, use Technical Minimal when the request specifies no style and the project has no design file. Pass it as an explicit design during creation. Existing diagrams retain the design selected for their edit or restyle workflow. The comparison records the evidence for choosing Technical Minimal. [Visual profile comparison](evaluations/diagram-skill/style-profile-validation/second-delivery/README.md)

**15. Consistency.** Share visual identity across the project while respecting each diagram type's conventions. A sequence diagram and a data model can share typography and color meanings while using different notation.

**16. Semantic color.** Start with neutral structure and a dominant accent. Add category colors deliberately. Pair meaningful color with labels, shapes, or line patterns so the meaning survives without color.

**17. Variants.** Develop light and dark variants where useful. Review each independently at its intended size.

**18. Selection evidence.** Compare the same content under equivalent conditions, including unseen cases and blind comparisons. Separate a fixed-geometry restyle from a redesign that changes composition. A style that depends on a different geometry needs a redesign trial to assess that benefit.

## Composing a diagram

**19. Plan first.** Identify the reader's question, central message, key relationships, and secondary information before drawing. Keep this planning internal unless a material decision needs the user's input.

**20. Match form to meaning.** Select and combine patterns that express the relationships. Fan-out suggests distribution, convergence shows aggregation, and parallel lanes reveal concurrent work.

**21. Containers.** Use a boundary to identify an entity, group related material, express responsibility, or anchor a connection. Use free text when a box would make an explanation look like a process step.

**22. Concrete examples.** Show a payload, document fragment, or intermediate result when it explains a transformation. Verify examples against the source or label them illustrative.

**23. Connections and annotations.** Plan routes and nearby annotation space together. Resolve branches, merges, and retries before placing notes. If a note obscures a route, try nearby space or reflow its text. Reconsider the composition when the permitted scope allows it. Keep decision-specific notes close to their decisions.

**24. Alternatives.** Consider multiple arrangements during planning. Render complete alternatives for exploration requests or where the complexity or value justifies the extra work.

**25. Diagram type.** Honor an explicit type and suggest an alternative if it would explain the subject better. Choose the representation when the user specifies only the question to answer.

## Reviewing a result

**26. Initial rubric.** Use these weights to compare results and calibrate them against reader feedback. Record the evidence behind each judgment.

| Dimension          | Weight | Review question                                             |
| ------------------ | -----: | ----------------------------------------------------------- |
| Semantic fidelity  |    20% | Do all required facts and relationships match the source?   |
| Explanatory value  |    20% | Can the reader answer the intended question?                |
| Composition        |    15% | Do grouping, hierarchy, and spacing guide the eye?          |
| Legibility         |    15% | Can the audience read the labels at publication size?       |
| Connections        |    10% | Can readers follow each path and identify both endpoints?   |
| Aesthetic quality  |    10% | Do the visual choices form a polished, distinctive whole?   |
| Visual consistency |     5% | Does the result follow the project's identity and notation? |
| Editability        |     5% | Can the intended elements and connections still be edited?  |

**27. Blocking defects.** A score cannot compensate for an invented fact, missing or ambiguous relationship, unreadable or overlapping text, unjustified crossing through an element, missed endpoint, ambiguous annotation, lost manual edit, explicit constraint violation, or failure to read in the intended medium. Disclose unresolved defects and mark the result unfinished.

**28. Four inspections.** Check the overview at reduced size, read the diagram at publication size, zoom in on edges and junctions, and trace the content against the original source.

**29. Division of review work.** Automate reliable checks for integrity, collisions, intersections, endpoints with geometric tolerances, actual contrast, and effective type size where the target is known. Flag suspicious alignments, bends, and annotation distances for review. Evaluate aesthetics, balance, and understanding visually. A warning alone cannot establish a defect.

**30. Reviewer.** Use self-review routinely. Seek an independent review for evaluations and particularly complex or demanding work. Hide version identities in comparisons where feasible.

**31. Refinement.** Normally allow up to two improvement passes after the first render. Stop early when ready, retain the best valid version, and reconsider the composition if the same defect persists. Extend the effort only for a clear, proportionate benefit.

**32. Evaluation sets.** Keep reference examples, regression cases, and unseen tasks separate. Compare correctness, visual quality, reader preferences, run-to-run variability, duration, token usage, and correction count. Identify missing measurements and limits on generalization.

**33. Reporting.** Briefly explain consequential design choices and disclose limitations. Provide detailed findings for audits or on request.

## How people use the skill

**34. One entry point.** Keep one installable `diagram-design` skill. Load relevant guidance on composition, notation, style, review, and tooling as needed. Keep the agent responsible for drawing and the scripts responsible for mechanical work, as in [ADR 0003](adr/0003-agents-draw-sequence-diagrams-directly.md).

**35. Intent determines what may change.** Work from the editable source. Preserve manual edits outside the requested change.

| Intent   | Permitted scope                                                               |
| -------- | ----------------------------------------------------------------------------- |
| Create   | Draw a new diagram from the request and source material.                      |
| Edit     | Change the requested part and the connections it affects.                     |
| Restyle  | Apply appearance changes while preserving content, geometry, and bindings.    |
| Redesign | Recompose and reroute within the user's constraints while preserving meaning. |
| Audit    | Report findings and proposed corrections, leaving the original intact.        |
| Explore  | Produce distinct alternatives for comparison and preserve the original.       |

If a font change clips a label during a restyle, report the defect and propose a redesign before moving elements. [ADR 0002](adr/0002-element-roles-after-excalidraw-com-save.md) describes the limits of verification after a manual save.

**36. Effort.** Infer effort from the request. Quick work uses direct composition and essential review. Standard work adds planning and refinement by default. Exhaustive work adds rendered alternatives, independent review, and detailed evaluation. The same blocking defects apply at every level.

**37. Questions.** Inspect available sources first. Ask only when missing information would materially change the result, such as which of two deployments the diagram should describe.

**38. Deliverables.** For creation and modification, provide one editable `.excalidraw` or `.mmd` source per view and default to PNG and SVG exports. See [ADR 0004](adr/0004-diagram-design.md) for engine selection. Respect explicit format requests. Include a custom `DESIGN.md` when requested or necessary to reproduce the identity. Deliver alternatives for exploration and keep temporary files out of the handoff.

**39. Portability.** Favor local operation and existing tools. Require a demonstrated problem, comparison of alternatives, verifiable benefit, and prior approval before adding a dependency.

**40. Development.** Reproduce the weakness, establish a reference, compare alternatives, and verify both regressions and unseen cases. Develop deterministic behavior test-first. Evaluate changes to instructions, styles, and composition with rendered comparisons and maintain a [reference gallery](../examples/README.md).
