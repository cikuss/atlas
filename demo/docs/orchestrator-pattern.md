# Central orchestrator

A central orchestrator is a single controller that calls each agent in turn and decides what happens next. Its main advantage is predictability: the order of steps is written down, so a run is easy to trace and to test.

The orchestrator also becomes the place where every failure is handled. Retries, budgets and timeouts live in one process, which keeps the cost of a run bounded.

The weakness is coupling. Every new agent, and every new way two agents might need to talk, means changing the orchestrator. The controller also has to carry enough context to route work, so it tends to grow large.

When the workflow is known in advance and only the content is creative, an orchestrator is usually the simpler choice.
