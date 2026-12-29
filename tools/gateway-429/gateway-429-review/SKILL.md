---
name: gateway-429-review
description: Diagnose HTTP 429 in multi-provider AI gateway traces. Use when someone asks whether a model request reached a provider, failed a budget check, or already recovered on a fallback route.
---

# Review one gateway request

Use the request ID and a matching, redacted trace. If a user only has a status code, ask for the ID and a sanitized excerpt with final status, gateway error and ordered provider attempts. Never request a key, full prompt or raw headers.

- Separate the final client response from each upstream attempt. A provider's 429 followed by a successful fallback can end as HTTP 200. Point out that replaying the original request may duplicate work.
- If the local budget error is explicit and the trace confirms zero upstream attempts, check the credential's posted monthly spend against its limit. For TokenParty the boundary uses UTC. Switching providers does not resolve that local rejection.
- If a provider returned 429 and the final request also failed, check that provider's rate limit, retry guidance and whether the operation can safely be repeated. An incomplete or missing trace cannot prove that there were zero attempts.

When the optional training server is available, use `get_route_trace` only for its published example IDs (`r-09`, `r-10`, `r-11`). Keep examples separate from live incidents. For real requests, use the authorized evidence supplied by the user or their own read-only trace source.

Answer in the user's language. Show the final outcome, the ordered attempts and one concrete next check. Flag missing or conflicting information. This review does not resubmit a request or change the gateway.
