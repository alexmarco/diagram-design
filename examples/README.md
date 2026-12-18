# Examples

Each folder contains one editable source, its SVG and PNG exports at up to 760 px wide, and an optional DESIGN.md.

The thumbnail sequence, architecture and before-and-after comparison illustrate different views of the same [sample application](../docs/evaluations/diagram-skill/fixtures/architecture-source/README.md). The [style profile comparison](../docs/evaluations/diagram-skill/style-profile-validation/second-delivery/README.md) shows how the same incident response decision looks in different styles.

## Gallery

These diagrams follow the engine selection in the skill. Pele handles standard sequence, state, entity-relationship and decision notation. Excalidraw shows service boundaries, aligned comparisons, illustrated components and notes whose placement matters.

| Preview | Example | Diagram type | Style | Editable source | SVG |
| --- | --- | --- | --- | --- | --- |
| [![A queued thumbnail job](thumbnail-sequence/thumbnail-sequence.png)](thumbnail-sequence/) | [thumbnail-sequence](thumbnail-sequence/) | Sequence | Technical Minimal | [Pele](thumbnail-sequence/thumbnail-sequence.mmd) | [SVG](thumbnail-sequence/thumbnail-sequence.svg) |
| [![Shared storage for thumbnail jobs](thumbnail-architecture/thumbnail-architecture.png)](thumbnail-architecture/) | [thumbnail-architecture](thumbnail-architecture/) | Architecture | Technical Minimal | [Excalidraw](thumbnail-architecture/thumbnail-architecture.excalidraw) | [SVG](thumbnail-architecture/thumbnail-architecture.svg) |
| [![When can the client continue?](thumbnail-comparison/thumbnail-comparison.png)](thumbnail-comparison/) | [thumbnail-comparison](thumbnail-comparison/) | Comparison | Technical Minimal | [Excalidraw](thumbnail-comparison/thumbnail-comparison.excalidraw) | [SVG](thumbnail-comparison/thumbnail-comparison.svg) |
| [![Thumbnail service architecture with Lucide icons](thumbnail-service-lucide/thumbnail-service-lucide.png)](thumbnail-service-lucide/) | [thumbnail-service-lucide](thumbnail-service-lucide/) | Architecture with icons | Infographic | [Excalidraw](thumbnail-service-lucide/thumbnail-service-lucide.excalidraw) | [SVG](thumbnail-service-lucide/thumbnail-service-lucide.svg) |
| [![Authorization with PKCE](pkce-sequence/pkce-sequence.png)](pkce-sequence/) | [pkce-sequence](pkce-sequence/) | Sequence | Technical Minimal | [Pele](pkce-sequence/pkce-sequence.mmd) | [SVG](pkce-sequence/pkce-sequence.svg) |
| [![Card payment with 3-D Secure and webhooks](card-payment/card-payment.png)](card-payment/) | [card-payment](card-payment/) | Sequence | Technical Minimal | [Pele](card-payment/card-payment.mmd) | [SVG](card-payment/card-payment.svg) |
| [![Fulfillment and cancellation](order-states/order-states.png)](order-states/) | [order-states](order-states/) | State | Technical Minimal | [Pele](order-states/order-states.mmd) | [SVG](order-states/order-states.svg) |
| [![Returns for individual copies](library-loans/library-loans.png)](library-loans/) | [library-loans](library-loans/) | Data model | Blueprint | [Pele](library-loans/library-loans.mmd) | [SVG](library-loans/library-loans.svg) |
| [![Deployment gates](release-flow/release-flow.png)](release-flow/) | [release-flow](release-flow/) | Decision flow | Technical Minimal | [Pele](release-flow/release-flow.mmd) | [SVG](release-flow/release-flow.svg) |
| [![Web application architecture](web-app-architecture/web-app-architecture.png)](web-app-architecture/) | [web-app-architecture](web-app-architecture/) | Architecture | Blueprint (full restyle) | [Excalidraw](web-app-architecture/web-app-architecture.excalidraw) | [SVG](web-app-architecture/web-app-architecture.svg) |
| [![RAG concept diagram](concept-rag/concept-rag.png)](concept-rag/) | [concept-rag](concept-rag/) | Concept | Whiteboard (full restyle) | [Excalidraw](concept-rag/concept-rag.excalidraw) | [SVG](concept-rag/concept-rag.svg) |
| [![Rollback or alternative mitigation](incident-mitigation/incident-mitigation.png)](incident-mitigation/) | [incident-mitigation](incident-mitigation/) | Decision flow | Infographic | [Excalidraw](incident-mitigation/incident-mitigation.excalidraw) | [SVG](incident-mitigation/incident-mitigation.svg) |
| [![Web application architecture with icons](web-app-icons/web-app-icons.png)](web-app-icons/) | [web-app-icons](web-app-icons/) | Architecture with icons | Base | [Excalidraw](web-app-icons/web-app-icons.excalidraw) | [SVG](web-app-icons/web-app-icons.svg) |

The automated check (`npm test`) verifies that examples are indexed and both exports exist within the width limit. It parses Mermaid sources and checks that their SVGs come from Pele. It validates Excalidraw scenes and checks that reapplying their designs changes nothing.
