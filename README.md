# Atlas

Atlas is a retrieval-grounded research pipeline built on LangChain.js. It takes a question and a folder of markdown or text documents, retrieves relevant chunks, analyses the evidence, red-teams the analysis, and writes a cited brief.

It is a CLI-first project: no database server, no vector service, and no hidden state.

## Try it locally

Use Node.js 24 and run these commands from the repository root. The demo uses a scripted local model and requires no credentials.

```sh
npm ci
npm run demo
npm run check
```

Browse [sample results](examples/) or [the demo implementation](demo/). The check command runs formatting checks, lint, type checking, compilation and tests. Keep real credentials in a local `.env` file and keep generated runs under `output/`. Review outputs before sharing them because they can contain prompts and source material.

## Architecture

```mermaid
flowchart LR
    Q[Question] --> P[Planner]
    C[Local corpus] --> S[Splitter]
    S --> K[Keyword index]
    P --> R[Scout agent]
    K --> R
    R -->|evidence memo + source ids| A[Analyst]
    A --> T[Red-team critic]
    T --> Y[Synthesizer]
    Y --> B[brief.md<br/>brief.json<br/>plan.json<br/>redteam.json]
```

The scout is a LangChain agent with one tool: `search_corpus`. The other stages are LangChain prompt chains with structured output. The retriever is a local TF-IDF-style keyword index, which keeps the demo dependency-free and easy to inspect.

## What each agent does

| Agent       | Responsibility                                         | Suggested model tier |
| ----------- | ------------------------------------------------------ | -------------------- |
| Planner     | Decomposes the question into search queries            | cheap and fast       |
| Scout       | Calls `search_corpus`, gathers source ids and evidence | cheap and fast       |
| Analyst     | Turns evidence into claim/evidence pairs               | strong               |
| Red-team    | Finds unsupported claims and missing angles            | cheap and fast       |
| Synthesizer | Writes the cited brief as structured JSON              | strong               |

## Requirements

- Node.js 22.13+, 24.x or 26.x
- An API key for OpenAI, Anthropic, or an OpenAI-compatible endpoint

## Setup

```bash
npm install
cp .env.example .env
```

`MODEL_PROVIDER` accepts `openai`, `anthropic`, or `openai-compatible`. For `openai-compatible`, set `MODEL_BASE_URL`.

## Run

Put documents in a folder:

```text
docs/
  event-sourcing.md
  crud.md
  caching.md
```

Then run:

```bash
npm run dev -- --docs ./docs --question "What are the trade-offs between event sourcing and CRUD for audit-heavy systems?"
```

Options:

- `--docs <directory>`: corpus folder
- `--question <text>`: research question
- `--out <directory>`: output directory
- `--top-k <number>`: chunks retrieved per search

The run writes `brief.md`, `brief.json`, `plan.json`, `redteam.json`, `scout-notes.md`, and `run.json`.

Unknown citation ids are reported at the end of the run and are not silently accepted.

## Try it without an API key

```bash
npm run demo
```

The demo indexes the three short documents in `demo/docs/`, asks a question about coordinating agents, and runs the real pipeline: the planner, a LangChain scout agent that calls the `search_corpus` tool, the analyst, the red-team critic and the synthesizer. It talks to a small scripted server on localhost (`demo/stub-server.ts`, replies in `demo/responder.ts`) instead of a model, so it needs no key and no network. The wording in the output is hand-written; what the demo checks is that the code, tools, files and message flow work end to end.

Sample output from a run is in [`examples/`](examples/README.md).

## Development

```bash
npm run build
npm run lint
npm run typecheck
npm run format:check
npm test
```

Tests cover text splitting, corpus loading, retrieval ranking, citation validation, and brief rendering. They use no model calls and need no API key.

## Design decisions and trade-offs

**A local keyword index instead of a vector database.** The point of this project is the pipeline and the citation contract, not infrastructure. A keyword index is deterministic, cheap, and easy to unit test. The trade-off is weaker semantic recall; swapping in a vector store is a contained change because the scout only sees a tool interface.

**A retrieval tool instead of pre-fetched context.** The scout can decide how many searches to run and which queries to refine. This mirrors how a human researcher works and keeps the context window smaller than dumping the whole corpus.

**Structured outputs at the boundaries.** The planner, red-team and synthesizer return Zod-validated objects. That makes the brief easy to render and makes citation ids explicit rather than buried in prose.

**Separate red-team stage.** The analyst is asked to build the strongest case; the red-team is asked to attack it. Splitting the roles catches different failures than asking one model to "be careful".

**Citations are validated, not trusted.** The model can still invent a source id. The pipeline compares every referenced id against the loaded chunks and reports unknown ids. The trade-off is that a syntactically valid but semantically wrong citation is not caught; only an id check is performed.

## Possible next steps

- Add hybrid retrieval with embeddings and a reranker.
- Persist corpus indexes between runs.
- Support PDF and HTML ingestion.
- Add a second synthesizer pass that resolves conflicts explicitly.
- Add an evaluation set with expected source ids per question.

## Citation checks

The CLI saves the brief for inspection and exits with a nonzero status if any source ID is absent from the corpus. This checks identifier membership only. Verify quotations and claims against the original documents.
