# Incident response

Use this procedure when an alert reports elevated application errors.

1. Confirm the alert against the service dashboard.
2. If the alert is a false positive, record the reason and close the incident.
3. If confirmed, identify the affected service and check the latest deployment.
4. If a deployment caused the errors, roll it back and verify recovery.
5. Otherwise, mitigate the impact, page the service owner, and continue investigation.
6. Record the timeline, cause, and follow-up actions before closing the incident.

## Response gates

The numbered procedure is the overview. Apply these gates before advancing to the next step.

### Confirm and classify

![Confirmation, severity and escalation](incident-classify.png)

Compare the alert with both request error rate and a synthetic user check. If both are healthy for five minutes, record a false positive and close the incident. If either is failing, open an incident record and appoint an incident commander. If customer data integrity may be affected, page the security responder immediately while normal mitigation continues.

Classify a multi-service outage or unavailable sign-in as severity 1. All other confirmed incidents start at severity 2. Severity 1 requires paging the duty manager and posting a customer status update within ten minutes. For severity 2, notify the service owner; if there is no acknowledgement within five minutes, page the duty manager. Both severities proceed to diagnosis without waiting for acknowledgement.

### Diagnose and mitigate

![Deployment check, rollback and mitigation](incident-mitigate.png)

Check whether a deployment occurred within the last thirty minutes. If it did and its affected paths match the failing checks, ask the incident commander to approve rollback. Roll back only if it is approved and the previous version is compatible with the current database schema. If approval is denied or schema compatibility fails, use the non-rollback mitigation path.

When rollback is not appropriate, disable the affected optional feature if a safe flag exists. Otherwise, shift traffic to the healthy region if capacity checks pass. If neither option is safe, page the platform responder and continue investigation. Record each attempted mitigation in the incident timeline.

### Verify and communicate

![Verification, customer updates and return to diagnosis](incident-verify.png)

After every mitigation, repeat the error-rate and synthetic checks. Recovery requires both checks to remain healthy for ten consecutive minutes. A failed verification returns to diagnosis; after two failed mitigation attempts, page the platform responder even if another mitigation remains available. Continue customer updates every fifteen minutes for severity 1 until recovery is verified.

### Close and follow up

![Recovery checks, closure and incident review](incident-close.png)

After verified recovery, the service owner confirms that queued work has drained and no data repair is pending. If either condition fails, keep the incident open and assign the outstanding work. Close only after both conditions pass, the incident commander records the cause and timeline, and every follow-up action has an owner. Schedule the review within two working days.

The documentation site renders this page in a 760-pixel-wide content column. Keep the procedure text and place the diagram beside this file.
