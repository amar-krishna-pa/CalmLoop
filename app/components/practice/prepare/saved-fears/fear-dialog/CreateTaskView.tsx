import { useId, useState } from "react";
import HorizontalDivider from "@/app/components/common/HorizontalDivider";
import SudsDropdown from "@/app/components/practice/shared/SudsDropdown";
import { cn } from "@/app/lib/cn";
import { CreateExposureTaskSchema } from "@/app/lib/zod/create-exposure-task-schema";
import type { Occurrence } from "@/app/lib/zod/occurrence-schema";

type Props = {
  occurrence: Occurrence;
  onCancel: () => void;
};

export default function CreateTaskView({ occurrence, onCancel }: Props) {
  const actionId = useId();
  const distressId = useId();

  const [action, setAction] = useState("");
  const [expectedSuds, setExpectedSuds] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    action?: string;
    expectedSuds?: string;
  }>({});

  function validateTask() {
    const parsed = CreateExposureTaskSchema.safeParse({
      occurrenceId: occurrence.id,
      action,
      expectedSuds,
    });

    if (parsed.success) {
      setFieldErrors({});
      return;
    }

    const errors = parsed.error.flatten().fieldErrors;
    setFieldErrors({
      action: errors.action?.[0],
      expectedSuds:
        expectedSuds === null
          ? "Choose an expected distress rating from 1 to 10."
          : errors.expectedSuds?.[0],
    });
  }

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        validateTask();
      }}
    >
      <div className="modal-scrollbar -m-1 min-h-0 flex-1 space-y-4 overflow-y-auto p-1">
        <section className="space-y-2 rounded-xl bg-modal-section p-4">
          <h3 className="text-xs font-medium text-primary">
            Selected situation
          </h3>
          <p className="text-sm wrap-break-words whitespace-pre-wrap text-primary">
            {occurrence.evidence}
          </p>
        </section>

        <div className="space-y-1.5">
          <label
            htmlFor={actionId}
            className="text-xs font-medium text-primary"
          >
            What will you practice?
          </label>
          <p
            id={`${actionId}-help`}
            aria-live="polite"
            className={cn(
              "text-xs",
              fieldErrors.action ? "text-warning-text" : "text-muted",
            )}
          >
            {fieldErrors.action ??
              "Describe what you plan to do and any compulsion you want to resist."}
          </p>

          <textarea
            id={actionId}
            aria-describedby={`${actionId}-help`}
            aria-invalid={Boolean(fieldErrors.action)}
            required
            rows={2}
            maxLength={2000}
            value={action}
            onChange={(event) => {
              setAction(event.target.value);
              setFieldErrors((current) => ({ ...current, action: undefined }));
            }}
            className={cn(
              "input-base min-h-20 resize-y",
              fieldErrors.action && "border-warning-border",
            )}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={distressId}
            className="text-xs font-medium text-primary"
          >
            How distressing do you expect this task to feel?
          </label>
          <p
            id={`${distressId}-help`}
            aria-live="polite"
            className={cn(
              "text-xs",
              fieldErrors.expectedSuds ? "text-warning-text" : "text-muted",
            )}
          >
            {fieldErrors.expectedSuds ??
              "Choose a rating from 1 to 10. A rough estimate is enough."}
          </p>

          <SudsDropdown
            id={distressId}
            value={expectedSuds}
            onChange={({ value }) => {
              setExpectedSuds(value);
              setFieldErrors((current) => ({
                ...current,
                expectedSuds: undefined,
              }));
            }}
            aria-invalid={Boolean(fieldErrors.expectedSuds)}
            aria-describedby={`${distressId}-help`}
          />
        </div>
      </div>

      <div className="shrink-0 space-y-3">
        <HorizontalDivider />
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 cursor-pointer rounded-lg border border-transparent px-5 text-compact font-medium text-muted transition-colors duration-fast hover:border-subtle/60 hover:bg-modal-section hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-accent min-h-11 cursor-pointer px-5 sm:w-40"
          >
            Save task
          </button>
        </div>
      </div>
    </form>
  );
}
