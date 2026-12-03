"use client";

import { useId, useState } from "react";
import { LuPencilLine } from "react-icons/lu";
import { toast } from "sonner";

import ExtractionPreviewModal from "@/app/components/practice/prepare/fear-extraction/fear-preview/ExtractionPreviewModal";
import LoadingSpinner from "@/app/components/loaders/LoadingSpinner";
import type { ExtractedFearPreview } from "@/app/types/fears";
import type { FearToSave } from "@/app/lib/zod/save-fears-schema";

type Props = {
  onSaved: () => void;
};

export default function FearInputCard({ onSaved }: Props) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [previewFears, setPreviewFears] = useState<
    ExtractedFearPreview[] | null
  >(null);

  async function handleSubmit() {
    setIsExtracting(true);
    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value.trim() }),
      });

      if (!response.ok) {
        toast.error("We couldn’t process your entry. You can try again.");
        return;
      }

      const { fears }: { fears: ExtractedFearPreview[] } =
        await response.json();

      // An entry with no OCD content in it is a correct result, not a failure.
      if (fears.length === 0) {
        toast.info(
          "We couldn’t identify a fear in this entry. You can add a little context or leave it here.",
        );
        setPreviewFears(null);
        return;
      }

      setPreviewFears(fears);
    } catch {
      toast.error("We couldn’t process your entry. You can try again.");
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleSave({ fears }: { fears: FearToSave[] }) {
    if (isSaving) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/fears", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fears }),
      });

      if (!response.ok) {
        toast.error("We couldn’t save your entry. You can try again.");
        return;
      }

      setPreviewFears(null);
      setValue("");

      toast.success("Entry saved.");

      onSaved();
    } catch {
      toast.error("We couldn’t save your entry. You can try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div className="bg-card border border-subtle rounded-xl p-4 flex min-h-0 max-h-[45%] shrink-0 flex-col gap-3 card-short">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <LuPencilLine size={15} className="text-muted" />
            <h2 className="text-sm font-semibold text-primary">
              Describe a situation
            </h2>
          </div>
          <p id={`${inputId}-help`} className="text-xs text-muted">
            Start with one sentence about what happened. If it helps, include
            what you feared or how you responded.
          </p>
        </div>

        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <label htmlFor={inputId} className="sr-only">
            What happened?
          </label>
          <textarea
            id={inputId}
            aria-describedby={`${inputId}-help`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="What happened?"
            disabled={isExtracting}
            maxLength={5000}
            className="min-h-0 flex-1 w-full resize-none rounded-xl border border-subtle bg-primary px-3 py-2 text-sm text-primary placeholder:text-[var(--text-muted)] transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="flex items-center justify-between gap-3 px-1">
            <p id={`${inputId}-ai`} className="text-xs text-muted">
              We use AI to process your entry, saved fears and themes to suggest
              matches. You can review and edit suggestions before saving.
            </p>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!value.trim() || isExtracting}
              aria-label={isExtracting ? "Finding fears" : "Find fears"}
              aria-busy={isExtracting}
              aria-describedby={`${inputId}-ai`}
              className="flex h-8 min-w-24 shrink-0 items-center justify-center rounded-lg bg-accent px-3 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              {isExtracting ? <LoadingSpinner /> : "Find fears"}
            </button>
          </div>
        </div>
      </div>

      {previewFears && (
        <ExtractionPreviewModal
          fears={previewFears}
          isSaving={isSaving}
          onDiscard={() => {
            if (!isSaving) setPreviewFears(null);
          }}
          onSave={handleSave}
        />
      )}
    </>
  );
}
