# Waypoint

![Waypoint interface](docs/desktop.jpg)

Run `node --test` from this project root with Node 24. Serve the `web/` directory with `python3 -m http.server 3034 --bind 127.0.0.1 --directory web` and open [the demo](http://127.0.0.1:3034/). Stop with Control-C. No package install, build, new database or API key is required.

**What happens if a tool accepts an action and the agent loses the acknowledgment?** This failure can duplicate a real-world effect even when a workflow records every successful step. Waypoint lets you break the run and observe the difference.

![Interactive execution map](docs/desktop.jpg)

Open any station or its label to inspect the current state. The cyan rails show how far the worker progressed. Amber marks the active station. Coral flags an interruption, refusal or duplicate. The bars show the advantage over random play for each matched start. The newest journal entry appears first.

[Original interface](docs/before.jpg) · [After recovery](docs/recovery.jpg)

## Try it twice

1. Keep **After write, before checkpoint** and leave **Reuse the same request key** on. The worker uses the raw [Coil benchmark](https://github.com/adhityan924/coil/blob/main/web/benchmark.json) to check 200 matched games. It requires at least 180 wins and a positive mean improvement. The model won 200 pairs with a mean gain of 24.29 apples.
2. Select **Approve release**. One receipt exists. The checkpoint still says approved. Refresh this tab to simulate losing in-memory state, then choose **Resume worker**. Two attempts return one receipt.
3. Choose **Compare other mode**. That starts a new experiment and clears the local ledger. Approve and resume again. This time the register records [two releases](docs/duplicate.jpg).
4. Try a failure before writing, after the checkpoint, or no failure. Each path should record only one release. Declining records none.

## Engineering choices

- [Worker](web/worker.mjs) runs the [decision logic](web/runtime.mjs) away from the UI. It evaluates actual model results using deterministic rules. No model, cluster or production deployment runs here.
- [Host](web/app.mjs) terminates the worker, writes checkpoints and manages the separate local tool register. The tool uses the approved run ID to look up a prior receipt. The register is scoped to this experiment.
- The tab's session storage survives refresh. This is a single-writer teaching model. A real deployment would need durable shared storage, atomic deduplication and authorization enforced outside the browser.

## Verification

Four Node tests cover benchmark integrity, approval, duplicate prevention and post-commit recovery. Browser checks exercised the four interruption settings, refresh across a failed write, approval, rejection and both retry modes. [Phone preview](docs/phone.jpg) · [Architecture and inspiration](DESIGN.md)

Bundled Geist is distributed under the [SIL Open Font License](web/geist.LICENSE.txt).
