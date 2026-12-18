# Examples

Each folder contains one editable source, its SVG and PNG exports, and an optional DESIGN.md.

| When does the app get a response? | Where does the queue live? |
| --- | --- |
| [![Pele sequence](thumbnail-sequence/thumbnail-sequence.png)](thumbnail-sequence/) | [![Excalidraw architecture](thumbnail-architecture/thumbnail-architecture.png)](thumbnail-architecture/) |
| Pele follows one successful upload through completion. | Excalidraw shows how the API and worker share a store. |

Both views use Technical Minimal and the same [sample application](../docs/evaluations/diagram-skill/fixtures/architecture-source/README.md). The [before and after comparison](thumbnail-comparison/) illustrates another design where the API returns a job ID.

Compare the same incident response decision in [Technical Minimal](../docs/evaluations/diagram-skill/style-profile-validation/second-delivery/technical-minimal/incident-mitigate.png), [Blueprint](../docs/evaluations/diagram-skill/style-profile-validation/second-delivery/blueprint/incident-mitigate.png), [Infographic](incident-mitigation/incident-mitigation.png) and [Whiteboard](../docs/evaluations/diagram-skill/style-profile-validation/second-delivery/whiteboard/incident-mitigate.png).


## Recommended examples

These examples follow the skill's engine selection. Use Pele for standard notation. Use Excalidraw when the layout, boundaries or annotations carry meaning. Start with the [PKCE approval sequence in Pele](pkce-sequence/). The [detailed Excalidraw scene](oauth-pkce/) illustrates participant groups, annotations and alternate paths.

| Preview | Example | Diagram type | Style | Editable source | SVG |
| --- | --- | --- | --- | --- | --- |
| [![A queued thumbnail job](thumbnail-sequence/thumbnail-sequence.png)](thumbnail-sequence/) | [thumbnail-sequence](thumbnail-sequence/) | Sequence | Technical Minimal | [Pele](thumbnail-sequence/thumbnail-sequence.mmd) | [SVG](thumbnail-sequence/thumbnail-sequence.svg) |
| [![Shared storage for thumbnail jobs](thumbnail-architecture/thumbnail-architecture.png)](thumbnail-architecture/) | [thumbnail-architecture](thumbnail-architecture/) | Architecture | Technical Minimal | [Excalidraw](thumbnail-architecture/thumbnail-architecture.excalidraw) | [SVG](thumbnail-architecture/thumbnail-architecture.svg) |
| [![When can the client continue?](thumbnail-comparison/thumbnail-comparison.png)](thumbnail-comparison/) | [thumbnail-comparison](thumbnail-comparison/) | Comparison | Technical Minimal | [Excalidraw](thumbnail-comparison/thumbnail-comparison.excalidraw) | [SVG](thumbnail-comparison/thumbnail-comparison.svg) |
| [![Thumbnail service architecture with Lucide icons](thumbnail-service-lucide/thumbnail-service-lucide.png)](thumbnail-service-lucide/) | [thumbnail-service-lucide](thumbnail-service-lucide/) | Architecture with icons | Infographic | [Excalidraw](thumbnail-service-lucide/thumbnail-service-lucide.excalidraw) | [SVG](thumbnail-service-lucide/thumbnail-service-lucide.svg) |
| [![Authorization with PKCE](pkce-sequence/pkce-sequence.png)](pkce-sequence/) | [pkce-sequence](pkce-sequence/) | Sequence | Technical Minimal | [Pele](pkce-sequence/pkce-sequence.mmd) | [SVG](pkce-sequence/pkce-sequence.svg) |
| [![Fulfillment and cancellation](order-states/order-states.png)](order-states/) | [order-states](order-states/) | State | Technical Minimal | [Pele](order-states/order-states.mmd) | [SVG](order-states/order-states.svg) |
| [![Returns for individual copies](library-loans/library-loans.png)](library-loans/) | [library-loans](library-loans/) | Data model | Blueprint | [Pele](library-loans/library-loans.mmd) | [SVG](library-loans/library-loans.svg) |
| [![Deployment gates](release-flow/release-flow.png)](release-flow/) | [release-flow](release-flow/) | Decision flow | Technical Minimal | [Pele](release-flow/release-flow.mmd) | [SVG](release-flow/release-flow.svg) |
| [![Web application architecture](web-app-architecture/web-app-architecture.png)](web-app-architecture/) | [web-app-architecture](web-app-architecture/) | Architecture | Blueprint (full restyle) | [Excalidraw](web-app-architecture/web-app-architecture.excalidraw) | [SVG](web-app-architecture/web-app-architecture.svg) |
| [![RAG concept diagram](concept-rag/concept-rag.png)](concept-rag/) | [concept-rag](concept-rag/) | Concept | Whiteboard (full restyle) | [Excalidraw](concept-rag/concept-rag.excalidraw) | [SVG](concept-rag/concept-rag.svg) |
| [![Rollback or alternative mitigation](incident-mitigation/incident-mitigation.png)](incident-mitigation/) | [incident-mitigation](incident-mitigation/) | Decision flow | Infographic | [Excalidraw](incident-mitigation/incident-mitigation.excalidraw) | [SVG](incident-mitigation/incident-mitigation.svg) |

## Excalidraw guide references

Use these scenes alongside the Excalidraw guides when editing existing diagrams or controlling placement. They also show variations such as the full and reduced shop data models.

| Preview | Example | Diagram type | Style | Editable source | SVG |
| --- | --- | --- | --- | --- | --- |
| [![OAuth 2.0 with PKCE](oauth-pkce/oauth-pkce.png)](oauth-pkce/) | [oauth-pkce](oauth-pkce/) | Sequence | Base | [Excalidraw](oauth-pkce/oauth-pkce.excalidraw) | [SVG](oauth-pkce/oauth-pkce.svg) |
| [![Card payment with webhook and 3-D Secure](card-payment/card-payment.png)](card-payment/) | [card-payment](card-payment/) | Sequence | Base | [Excalidraw](card-payment/card-payment.excalidraw) | [SVG](card-payment/card-payment.svg) |
| [![Online order life cycle](order-lifecycle/order-lifecycle.png)](order-lifecycle/) | [order-lifecycle](order-lifecycle/) | State | Base | [Excalidraw](order-lifecycle/order-lifecycle.excalidraw) | [SVG](order-lifecycle/order-lifecycle.svg) |
| [![Online shop data model](online-shop-data-model/online-shop-data-model.png)](online-shop-data-model/) | [online-shop-data-model](online-shop-data-model/) | Data model | Base | [Excalidraw](online-shop-data-model/online-shop-data-model.excalidraw) | [SVG](online-shop-data-model/online-shop-data-model.svg) |
| [![Online shop data model (reduced)](online-shop-reduced/online-shop-reduced.png)](online-shop-reduced/) | [online-shop-reduced](online-shop-reduced/) | Data model | Base | [Excalidraw](online-shop-reduced/online-shop-reduced.excalidraw) | [SVG](online-shop-reduced/online-shop-reduced.svg) |
| [![CI/CD pipeline](ci-cd-pipeline/ci-cd-pipeline.png)](ci-cd-pipeline/) | [ci-cd-pipeline](ci-cd-pipeline/) | Decision flow | Corporate grey (partial: colors and font) | [Excalidraw](ci-cd-pipeline/ci-cd-pipeline.excalidraw) | [SVG](ci-cd-pipeline/ci-cd-pipeline.svg) |
| [![Web application architecture with icons](web-app-icons/web-app-icons.png)](web-app-icons/) | [web-app-icons](web-app-icons/) | Architecture with icons | Base | [Excalidraw](web-app-icons/web-app-icons.excalidraw) | [SVG](web-app-icons/web-app-icons.svg) |

The automated check (`npm test`) verifies that examples are indexed and both exports exist. It parses Mermaid sources and checks that their SVGs come from Pele. It validates Excalidraw scenes and checks that reapplying their designs changes nothing.
