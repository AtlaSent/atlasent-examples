# Golden-path demo — speaker notes

Run `GOLDEN_PATH_PACE_MS=400 npm run dry-run` from this directory. Tell the audience that the five scenes display expected outcomes from the [fixture](./scenarios.json). The rehearsal makes no runtime requests.

| Scene | What to point out |
|---|---|
| Normal deploy | The fixture expects allow for a tagged release during business hours. |
| After-hours deploy | The fixture switches to an unfamiliar contractor without MFA. The expected decision is deny. |
| Step-up recovery | Compare the same contractor’s request after MFA and approval. The expected decision changes to allow. |
| LIMS write | The fixture names the sample, assay and analyst. To see where a write is gated, open the [LIMS example](../../regulated/lims-write/main.py). |
| Bulk clinical export | The same analyst requests a large export to personal storage. The fixture expects deny. |

For the next demonstration, follow the [deploy-gate guide](../01-deploy-gate/README.md). It gives separate steps for the local contract tests and lists the prerequisites for recording a staging decision.
