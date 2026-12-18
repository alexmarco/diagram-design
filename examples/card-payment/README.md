# Card payment with 3-D Secure

This sequence follows a successful card payment through authentication and asynchronous confirmation. Stripe can request a visible 3-D Secure challenge or authenticate without one. The shop sends a receipt on the first successful delivery. Stripe retries delivery if it does not receive a successful HTTP response. [3-D Secure authentication flow](https://docs.stripe.com/payments/3d-secure/authentication-flow) · [Webhook retries and duplicate events](https://docs.stripe.com/webhooks#handle-duplicate-events)

Open the [editable Mermaid source](card-payment.mmd), [SVG](card-payment.svg) or [PNG](card-payment.png).
