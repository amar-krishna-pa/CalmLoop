import { z } from "zod";

export const OccurrenceSchema = z.object({
  id: z.string().uuid(),
  evidence: z.string(),
  behaviors: z.array(z.string()),
  createdAt: z.iso.datetime(),
});

export type Occurrence = z.infer<typeof OccurrenceSchema>;

export const OccurrenceWithTaskCountSchema = OccurrenceSchema.extend({
  exposureTaskCount: z.number().int().nonnegative(),
});

export type OccurrenceWithTaskCount = z.infer<
  typeof OccurrenceWithTaskCountSchema
>;
