# Sample output

These files were produced by `npm run demo`, which runs the real CLI against a **scripted local endpoint**, not a language model. The text was written by hand in `demo/responder.ts`.

They show what the project writes and how the agents hand work to each other. They say nothing about output quality, which depends on the model you configure.

`brief.md` is the cited brief; `scout-notes.md` is the evidence the scout retrieved with its search tool; `plan.json` and `redteam.json` are the planner and red-team outputs. Citation validation passes because every cited id was returned by the real retrieval step over `demo/docs/`.

Regenerate them with:

```bash
npm run demo -- examples/demo-run
```
