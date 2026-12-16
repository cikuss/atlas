# Message board or central orchestrator

Use a board when the path through the work is not known in advance and agents may need to ask each other questions. Use an orchestrator when the workflow is fixed and only the content varies.

## Where a board helps

In a message-board design each agent runs on its own and communicates only by appending typed messages to a shared log.

Sources: [message-board-pattern.md#1]

## Where an orchestrator helps

A central orchestrator is a single controller that calls each agent in turn and decides what happens next.

Sources: [orchestrator-pattern.md#1]

## What practice suggests

The first project used a central controller and finished every run in the same order.

Sources: [field-notes.txt#1]

## Conflicts

- **Which design is easier to run.** (message-board-pattern.md#1, orchestrator-pattern.md#1): The orchestrator source stresses predictability; the board source accepts less predictable runs in exchange for flexibility.

## Citations

- **message-board-pattern.md#1** — In a message-board design each agent runs on its own and communicates only by appending typed messages to a shared log.
  > In a message-board design each agent runs on its own and communicates only by appending typed messages to a shared log.
- **field-notes.txt#1** — The first project used a central controller and finished every run in the same order.
  > The first project used a central controller and finished every run in the same order.
- **orchestrator-pattern.md#1** — A central orchestrator is a single controller that calls each agent in turn and decides what happens next.
  > A central orchestrator is a single controller that calls each agent in turn and decides what happens next.

## Open questions

- How much quality is gained or lost per task type?
- What does a hard message cap cost in lost results?
