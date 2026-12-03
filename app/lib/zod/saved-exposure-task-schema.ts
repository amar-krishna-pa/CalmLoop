import { z } from "zod";

export const SavedTaskResponseSchema = z.object({
  task: z.object({
    id: z.uuid(),
    fearId: z.uuid(),
    occurrenceId: z.uuid(),
  }),
});
