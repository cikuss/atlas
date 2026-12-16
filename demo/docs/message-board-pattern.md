# Shared message board

In a message-board design each agent runs on its own and communicates only by appending typed messages to a shared log. An agent reads the messages addressed to it and posts only when it needs something from another agent.

Because agents never call each other, one agent can be replaced, restarted or moved to another machine without the others noticing. The log is also a complete, replayable record of how a result was produced.

A board suits work where the path is not known in advance: an agent may need to ask a colleague a question halfway through a task, and the colleague can answer from its own memory.

The cost is less predictable runs. Without a controller, loops are possible, so a board needs hard limits on total messages and on posts per turn, enforced in code rather than in prompts.
