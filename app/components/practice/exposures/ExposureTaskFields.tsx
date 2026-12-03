"use client";

import SudsDropdown from "@/app/components/practice/shared/SudsDropdown";

export type ExposureTaskFieldErrors = {
  action?: string[];
  expectedSuds?: string[];
};

type Props = {
  formId: string;
  fearName: string;
  action: string;
  expectedSuds: number | null;
  fieldErrors: ExposureTaskFieldErrors;
  isSaving: boolean;
  onActionChange: ({ action }: { action: string }) => void;
  onExpectedSudsChange: ({
    expectedSuds,
  }: {
    expectedSuds: number | null;
  }) => void;
};

export default function ExposureTaskFields({
  formId,
  fearName,
  action,
  expectedSuds,
  fieldErrors,
  isSaving,
  onActionChange,
  onExpectedSudsChange,
}: Props) {
  return (
    <fieldset
      disabled={isSaving}
      className="modal-scrollbar -m-1 min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto p-1"
    >
      <dl className="space-y-1.5 rounded-lg bg-modal-section/70">
        <dt className="text-xs font-medium text-muted">Saved fear</dt>
        <dd className="whitespace-pre-wrap wrap-break-words text-sm text-primary">
          {fearName}
        </dd>
      </dl>
      <div className="space-y-1.5">
        <label
          htmlFor={`${formId}-action`}
          className="text-xs font-medium text-primary"
        >
          What will you practice?
        </label>
        <p id={`${formId}-action-help`} className="text-xs text-muted">
          Describe what you plan to do and any compulsion you want to resist.
        </p>
        <textarea
          id={`${formId}-action`}
          value={action}
          onChange={(event) => onActionChange({ action: event.target.value })}
          rows={2}
          maxLength={2000}
          aria-invalid={Boolean(fieldErrors.action)}
          aria-describedby={`${formId}-action-help ${formId}-action-feedback`}
          className="input-base min-h-20 resize-y"
        />
        <p
          id={`${formId}-action-feedback`}
          aria-live="polite"
          className="text-xs text-warning-text empty:hidden"
        >
          {fieldErrors.action?.[0]}
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${formId}-distress`}
          className="text-xs font-medium text-primary"
        >
          Expected distress
        </label>
        <p id={`${formId}-distress-help`} className="text-xs text-muted">
          How distressing do you expect this task to feel? 1 means mild distress
          and 10 means very intense distress.
        </p>
        <SudsDropdown
          id={`${formId}-distress`}
          value={expectedSuds}
          onChange={({ value }) =>
            onExpectedSudsChange({ expectedSuds: value })
          }
          disabled={isSaving}
          aria-invalid={Boolean(fieldErrors.expectedSuds)}
          aria-describedby={`${formId}-distress-help ${formId}-distress-feedback`}
        />
        <p
          id={`${formId}-distress-feedback`}
          aria-live="polite"
          className="text-xs text-warning-text empty:hidden"
        >
          {fieldErrors.expectedSuds?.[0]}
        </p>
      </div>
    </fieldset>
  );
}
