import { z } from 'zod';

export const chunkSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  text: z.string().min(1),
});

export const planSchema = z.object({
  queries: z.array(z.string().min(1)).min(2).max(6),
});

export const redTeamSchema = z.object({
  unsupportedClaims: z.array(z.string()),
  missingAngles: z.array(z.string()),
  riskyAssertions: z.array(z.string()),
});

export const citationSchema = z.object({
  sourceId: z.string().min(1),
  claim: z.string().min(1),
  quote: z.string().min(1),
});

export const briefSectionSchema = z.object({
  heading: z.string().min(1),
  body: z.string().min(1),
  sourceIds: z.array(z.string().min(1)),
});

export const briefSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  sections: z.array(briefSectionSchema).min(1),
  citations: z.array(citationSchema).min(1),
  conflicts: z.array(
    z.object({
      claim: z.string().min(1),
      sources: z.array(z.string().min(1)),
      note: z.string().min(1),
    }),
  ),
  openQuestions: z.array(z.string()),
});

export type Chunk = z.infer<typeof chunkSchema>;
export type Plan = z.infer<typeof planSchema>;
export type RedTeamReport = z.infer<typeof redTeamSchema>;
export type Citation = z.infer<typeof citationSchema>;
export type Brief = z.infer<typeof briefSchema>;
