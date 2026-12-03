import { z } from "zod";

export const CreateExposureTaskSchema = z.strictObject({
  occurrenceId: z.string().uuid(),
  action: z
    .string()
    .trim()
    .min(1, "Enter an action to practice.")
    .max(2000, "Keep the action to 2,000 characters or fewer."),
  expectedSuds: z
    .number()
    .int("Expected distress must be a whole number from 1 to 10.")
    .min(1, "Expected distress must be from 1 to 10.")
    .max(10, "Expected distress must be from 1 to 10."),
});
