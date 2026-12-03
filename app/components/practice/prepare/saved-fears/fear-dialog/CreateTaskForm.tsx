import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import HorizontalDivider from "@/app/components/common/HorizontalDivider";
import LoadingSpinner from "@/app/components/loaders/LoadingSpinner";
import SudsDropdown from "@/app/components/practice/shared/SudsDropdown";
import { cn } from "@/app/lib/cn";
import { CreateExposureTaskSchema } from "@/app/lib/zod/create-exposure-task-schema";
import type { Occurrence } from "@/app/lib/zod/occurrence-schema";
import { SavedTaskResponseSchema } from "@/app/lib/zod/saved-exposure-task-schema";

type Props = {
  fearId: string;
  occurrence: Occurrence;
  onCancel: () => void;
  onSaved: ({ occurrenceId }: { occurrenceId: string }) => void;
  onSavingChange: ({ isSaving }: { isSaving: boolean }) => void;
};

export default function CreateTaskForm({
  fearId,
  occurrence,
  onCancel,
  onSaved,
  onSavingChange,
}: Props) {
  const actionId = useId();
  const distressId = useId();

  const [action, setAction] = useState("");
  const [expectedSuds, setExpectedSuds] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const savingRef = useRef(false);

  const [fieldErrors, setFieldErrors] = useState<{
    action?: string;
    expectedSuds?: string;
  }>({});

  async function saveTask() {
    if (savingRef.current) return;

    const parsed = CreateExposureTaskSchema.safeParse({
      occurrenceId: occurrence.id,
      action,
      expectedSuds,
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        action: errors.action?.[0],
        expectedSuds:
          expectedSuds === null
            ? "Choose an expected distress rating from 1 to 10."
            : errors.expectedSuds?.[0],
      });
      return;
    }

    setFieldErrors({});
    savingRef.current = true;
    setIsSaving(true);
    onSavingChange({ isSaving: true });

    try {
      const response = await fetch(`/api/fears/${fearId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "We couldn’t save your task. Sign in and try again."
            : response.status === 404
              ? "This situation isn’t available. Choose another saved situation."
              : "We couldn’t save your task. You can try again.",
        );
        return;
      }

      const { task } = SavedTaskResponseSchema.parse(await response.json());
      onSaved({ occurrenceId: task.occurrenceId });
    } catch {
      toast.error(
        "We couldn’t confirm whether your task was saved. You can close this form and check Exposure.",
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
      onSavingChange({ isSaving: false });
    }
  }

  return (
    <form
      noValidate
      aria-busy={isSaving}
      className="flex min-h-0 flex-1 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void saveTask();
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
            disabled={isSaving}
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
            disabled={isSaving}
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
            disabled={isSaving}
            onClick={onCancel}
            className="min-h-11 cursor-pointer rounded-lg border border-transparent px-5 text-compact font-medium text-muted transition-colors duration-fast hover:border-subtle/60 hover:bg-modal-section hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            aria-label={isSaving ? "Saving task" : "Save task"}
            className="btn-accent flex min-h-11 min-w-28 cursor-pointer items-center justify-center px-5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-40"
          >
            {isSaving ? <LoadingSpinner /> : "Save task"}
          </button>
        </div>
      </div>
    </form>
  );
}
