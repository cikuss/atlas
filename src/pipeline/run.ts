import type { AtlasConfig } from '../config/env.js';
import { analyzeEvidence } from '../agents/analyst.js';
import { planResearch } from '../agents/planner.js';
import { redTeamAnalysis } from '../agents/red-team.js';
import { runScout } from '../agents/scout.js';
import { synthesizeBrief } from '../agents/synthesizer.js';
import { createChatModel } from '../llm/models.js';
import type { KeywordIndex } from '../tools/keyword-index.js';
import { createRetrievalTool } from '../tools/retrieval.js';
import type { Brief, Plan, RedTeamReport } from '../types/research.js';

export interface AtlasRunResult {
  question: string;
  plan: Plan;
  scoutNotes: string;
  analysis: string;
  redTeam: RedTeamReport;
  brief: Brief;
}

export async function runAtlasPipeline(
  config: AtlasConfig,
  index: KeywordIndex,
  question: string,
): Promise<AtlasRunResult> {
  const plannerModel = createChatModel(config, config.models.planner, 0.2);
  const scoutModel = createChatModel(config, config.models.scout, 0.1);
  const analystModel = createChatModel(config, config.models.analyst, 0.3);
  const redTeamModel = createChatModel(config, config.models.redTeam, 0.2);
  const synthesizerModel = createChatModel(config, config.models.synthesizer, 0.3);

  const plan = await planResearch(plannerModel, question);
  const scoutNotes = await runScout(
    scoutModel,
    createRetrievalTool(index, config.topK),
    question,
    plan,
  );
  const analysis = await analyzeEvidence(analystModel, question, scoutNotes);
  const redTeam = await redTeamAnalysis(redTeamModel, question, analysis);
  const brief = await synthesizeBrief(synthesizerModel, question, analysis, redTeam);

  return { question, plan, scoutNotes, analysis, redTeam, brief };
}
