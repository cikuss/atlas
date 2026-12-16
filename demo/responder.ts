import { lastUserText, messageText, systemText, type Responder } from './stub-server.js';

/**
 * Scripted replies for the atlas pipeline. The scout really searches the demo corpus through
 * its tool, and the later stages cite whatever ids that search returned, so the output is
 * grounded in the documents even though no model wrote it.
 */

interface Evidence {
  id: string;
  snippet: string;
}

const PLANNED_QUERIES = [
  'message board agents communicate',
  'central orchestrator coordination',
  'limits loops cost',
];

// Skips headings and one-line titles so the snippet is a real sentence.
const MIN_LINE_CHARS = 60;

const EVIDENCE_LINE = /^- (\S+#\d+): (.*)$/gm;

export const respond: Responder = (request) => {
  const system = systemText(request);
  const user = lastUserText(request);

  if (system.includes('research planner')) {
    return { json: { queries: PLANNED_QUERIES } };
  }
  if (system.includes('retrieval scout')) {
    return scout(request.messages);
  }
  if (system.includes('analyst')) {
    return { text: analysis(evidenceIn(user)) };
  }
  if (system.includes('red-team')) {
    return {
      json: {
        unsupportedClaims: ['No source measures quality; the field notes say so themselves.'],
        missingAngles: ['Cost per run is mentioned but never quantified.'],
        riskyAssertions: ['Calling either design "better" without a task in mind.'],
      },
    };
  }
  return { json: brief(evidenceIn(user)) };
};

function scout(messages: Parameters<Responder>[0]['messages']) {
  const results = messages.filter((message) => message.role === 'tool');
  const next = PLANNED_QUERIES[results.length];
  if (next) {
    return { tool: { name: 'search_corpus', args: { query: next } } };
  }
  const evidence = dedupe(results.flatMap((message) => parseHits(messageText(message))));
  const lines = evidence.map((item) => `- ${item.id}: ${item.snippet}`);
  return { text: `Evidence memo\n${lines.join('\n')}` };
}

function parseHits(raw: string): Evidence[] {
  try {
    const hits: unknown = JSON.parse(raw);
    if (!Array.isArray(hits)) {
      return [];
    }
    return hits.flatMap((hit: unknown) => {
      if (hit === null || typeof hit !== 'object') {
        return [];
      }
      const { sourceId, text } = hit as { sourceId?: unknown; text?: unknown };
      return typeof sourceId === 'string' && typeof text === 'string'
        ? [{ id: sourceId, snippet: firstSentence(text) }]
        : [];
    });
  } catch {
    return [];
  }
}

function firstSentence(text: string): string {
  const body = text
    .split('\n')
    .filter((line) => !line.startsWith('#') && line.trim().length >= MIN_LINE_CHARS)
    .join(' ');
  const end = body.search(/[.!?](\s|$)/);
  return (end === -1 ? body : body.slice(0, end + 1)).slice(0, 220);
}

function dedupe(items: Evidence[]): Evidence[] {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

function evidenceIn(text: string): Evidence[] {
  return [...text.matchAll(EVIDENCE_LINE)].flatMap((match) =>
    match[1] && match[2] ? [{ id: match[1], snippet: match[2] }] : [],
  );
}

function analysis(evidence: Evidence[]): string {
  const claims = evidence.map((item) => `- ${item.id}: ${item.snippet}`);
  return [
    'Claims and evidence',
    ...claims,
    '',
    'The sources agree that a board trades predictability for flexibility. They differ on',
    'whether that trade is worth it, and the field notes are impressions, not measurements.',
  ].join('\n');
}

function brief(evidence: Evidence[]) {
  const group = (needle: string) => evidence.filter((item) => item.id.includes(needle));
  const board = group('message-board');
  const orchestrator = group('orchestrator');
  const notes = group('field-notes');
  const sections = [
    { heading: 'Where a board helps', items: board },
    { heading: 'Where an orchestrator helps', items: orchestrator },
    { heading: 'What practice suggests', items: notes },
  ].filter((section) => section.items.length > 0);

  const first = evidence[0];
  return {
    title: 'Message board or central orchestrator',
    summary:
      'Use a board when the path through the work is not known in advance and agents may need to ask each other questions. Use an orchestrator when the workflow is fixed and only the content varies.',
    sections: sections.map((section) => ({
      heading: section.heading,
      body: section.items.map((item) => item.snippet).join(' '),
      sourceIds: section.items.map((item) => item.id),
    })),
    citations: evidence.map((item) => ({
      sourceId: item.id,
      claim: item.snippet,
      quote: item.snippet,
    })),
    conflicts:
      board[0] && orchestrator[0]
        ? [
            {
              claim: 'Which design is easier to run.',
              sources: [board[0].id, orchestrator[0].id],
              note: 'The orchestrator source stresses predictability; the board source accepts less predictable runs in exchange for flexibility.',
            },
          ]
        : [],
    openQuestions: [
      first ? 'How much quality is gained or lost per task type?' : 'No evidence was retrieved.',
      'What does a hard message cap cost in lost results?',
    ],
  };
}
