# Execution model

A tab owns two independent session storage keys. The workflow checkpoint holds evidence, approval and status. The release register records each accepted request independently. A Web Worker makes deterministic routing decisions. The host persists state and can actually terminate the worker on a chosen boundary. Closing the tab ends the experiment.

```mermaid
flowchart LR
  E[Coil trial pairs] --> W[Worker]
  W --> H[Human decision]
  H --> C[Checkpoint]
  C --> W
  W --> T[Local release register]
  T -->|Acknowledgment| C
  C --> V[Trace and receipts]
  T --> V
```

The visual reference is a railway operations diagram. A signal changes at each persisted boundary. The decision, receipts and retry controls stay available beside the trace. Use a dark ink surface, electric gold routes and a cyan receipt path.

The failure mode is inspired by [Pydantic AI's DBOS guide](https://github.com/pydantic/pydantic-ai/blob/main/docs/harness/dbos.md). This is an independent implementation without those dependencies.

## Visual direction

I considered a terminal, a rail timetable and an isometric switching yard. The yard makes the separation between a write and a saved checkpoint visible. Follow the lit route, inspect each station, approve the local release, then compare the surviving receipts. Use a cool blue city, warm amber for the decision and coral for an interruption.

Use original SVG artwork, native controls, keyboard access and reduced motion. Keep actions available without waiting for an animation.
