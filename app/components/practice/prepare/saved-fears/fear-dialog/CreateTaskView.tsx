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
  const [hasLeftAction, setHasLeftAction] = useState(false);
  const [hasLeftDistress, setHasLeftDistress] = useState(false);

  const actionResult = CreateExposureTaskSchema.shape.action.safeParse(action);
  const distressResult =
    CreateExposureTaskSchema.shape.expectedSuds.safeParse(expectedSuds);
  const actionError =
    hasLeftAction && !actionResult.success
      ? actionResult.error.issues[0]?.message
      : undefined;
  const distressError =
    hasLeftDistress && !distressResult.success
      ? "Choose an expected distress rating from 1 to 10."
      : undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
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
              actionError ? "text-warning-text" : "text-muted",
            )}
          >
            {actionError ??
              "Describe what you plan to do and any compulsion you want to resist."}
          </p>
          <textarea
            id={actionId}
            aria-describedby={`${actionId}-help`}
            aria-invalid={Boolean(actionError)}
            required
            rows={2}
            maxLength={2000}
            value={action}
            onChange={(event) => setAction(event.target.value)}
            onBlur={() => setHasLeftAction(true)}
            className={cn(
              "input-base min-h-20 resize-y",
              actionError && "border-warning-border",
            )}
          />
        </div>

        <div
          className="space-y-1.5"
          onBlur={(event) => {
            const next = event.relatedTarget;
            const options = document.getElementById(`${distressId}-options`);
            if (
              next instanceof Node &&
              (event.currentTarget.contains(next) || options?.contains(next))
            ) {
              return;
            }
            setHasLeftDistress(true);
          }}
        >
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
              distressError ? "text-warning-text" : "text-muted",
            )}
          >
            {distressError ??
              "Choose a rating from 1 to 10. A rough estimate is enough."}
          </p>
          <SudsDropdown
            id={distressId}
            value={expectedSuds}
            onChange={({ value }) => setExpectedSuds(value)}
            aria-invalid={Boolean(distressError)}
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
            type="button"
            disabled
            className="btn-accent min-h-11 px-5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-40"
          >
            Save task
          </button>
        </div>
      </div>
    </div>
  );
}
