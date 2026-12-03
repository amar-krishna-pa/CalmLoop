import { useId, useState } from "react";
import HorizontalDivider from "@/app/components/common/HorizontalDivider";
import SudsDropdown from "@/app/components/practice/shared/SudsDropdown";
import type { Occurrence } from "@/app/lib/zod/occurrence-schema";

type Props = {
  occurrence: Occurrence;
  onCancel: () => void;
};

export default function CreateTaskView({ occurrence, onCancel }: Props) {
  const actionId = useId();
  const difficultyId = useId();

  const [expectedDifficulty, setExpectedDifficulty] = useState<number | null>(
    null,
  );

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
          <p id={`${actionId}-help`} className="text-xs text-muted">
            Describe what you plan to do and any compulsion you want to resist.
          </p>
          <textarea
            id={actionId}
            aria-describedby={`${actionId}-help`}
            required
            rows={2}
            maxLength={2000}
            className="input-base min-h-20 resize-y"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={difficultyId}
            className="text-xs font-medium text-primary"
          >
            How challenging do you expect this task to feel?
          </label>
          <p id={`${difficultyId}-help`} className="text-xs text-muted">
            Choose a rating from 0 to 10. A rough estimate is enough.
          </p>
          <SudsDropdown
            id={difficultyId}
            scale="difficulty"
            value={expectedDifficulty}
            onChange={({ value }) => setExpectedDifficulty(value)}
            aria-describedby={`${difficultyId}-help`}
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
