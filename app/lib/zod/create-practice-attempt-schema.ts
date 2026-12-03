import { z } from "zod";

export const CreatePracticeAttemptSchema = z.strictObject({
  suds: z
    .number()
    .int("After-practice distress must be a whole number from 1 to 10.")
    .min(1, "After-practice distress must be from 1 to 10.")
    .max(10, "After-practice distress must be from 1 to 10."),
});
