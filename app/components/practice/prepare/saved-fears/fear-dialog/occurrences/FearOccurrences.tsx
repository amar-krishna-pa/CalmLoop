"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import LoadingSpinner from "@/app/components/loaders/LoadingSpinner";
import { z } from "zod";
import {
  OccurrenceWithTaskCountSchema,
  type OccurrenceWithTaskCount,
} from "@/app/lib/zod/occurrence-schema";
import FearOccurrencesLoader from "@/app/components/loaders/FearOccurrencesLoader";
import { cn } from "@/app/lib/cn";

const OccurrencesSchema = z.object({
  occurrences: z.array(OccurrenceWithTaskCountSchema),
});

type Props = {
  fearId: string;
  occurrences: OccurrenceWithTaskCount[] | null;
  onCreateTask: ({
    occurrence,
  }: {
    occurrence: OccurrenceWithTaskCount;
  }) => void;
  onEdit: ({ occurrence }: { occurrence: OccurrenceWithTaskCount }) => void;
  onOccurrencesLoaded: (occurrences: OccurrenceWithTaskCount[]) => void;
};

export default function FearOccurrences({
  fearId,
  occurrences,
  onCreateTask,
  onEdit,
  onOccurrencesLoaded,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [expandedBehaviorsOccurrenceId, setExpandedBehaviorsOccurrenceId] =
    useState<string | null>(null);

  useEffect(() => {
    if (occurrences !== null) return;

    const controller = new AbortController();

    async function loadOccurrences() {
      try {
        const response = await fetch(`/api/fears/${fearId}/occurrences`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Please sign in to view situations."
              : "We couldn’t load situations. You can try again.",
          );
        }

        const data = OccurrencesSchema.parse(await response.json());
        if (!controller.signal.aborted) {
          onOccurrencesLoaded(data.occurrences);
          setError(null);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error && error.message.startsWith("Please sign in")
              ? error.message
              : "We couldn’t load situations. You can try again.",
          );
        }
      }
    }

    void loadOccurrences().finally(() => {
      if (!controller.signal.aborted) setIsRetrying(false);
    });

    return () => controller.abort();
  }, [fearId, attempt, occurrences, onOccurrencesLoaded]);

  return (
    <section className="space-y-1" aria-label="Situations">
      <h3 className="text-xs font-medium text-primary">Situations</h3>
      <div className="min-h-52">
        {error ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-warning-text">
              {error}
            </p>
            <button
              type="button"
              className="btn-accent flex h-8 min-w-24 items-center justify-center cursor-pointer px-3 py-0"
              disabled={isRetrying}
              onClick={() => {
                setIsRetrying(true);
                setAttempt((current) => current + 1);
              }}
            >
              {isRetrying ? <LoadingSpinner /> : "Try again"}
            </button>
          </div>
        ) : occurrences === null ? (
          <FearOccurrencesLoader />
        ) : occurrences.length === 0 ? (
          <p className="text-sm text-muted">
            No situations yet. Situations linked to this fear will appear here.
          </p>
        ) : (
          <ol className="space-y-5">
            {occurrences.map((occurrence) => {
              const areBehaviorsExpanded =
                expandedBehaviorsOccurrenceId === occurrence.id;
              const behaviors = [...new Set(occurrence.behaviors)];

              return (
                <li key={occurrence.id} className="snap-start space-y-0">
                  <div className="flex items-center justify-between gap-3">
                    <time
                      dateTime={occurrence.createdAt}
                      className="text-xs text-muted"
                    >
                      {new Date(occurrence.createdAt).toLocaleString(
                        undefined,
                        {
                          dateStyle: "medium",
                          timeStyle: "short",
                        },
                      )}
                    </time>

                    <div className="flex shrink-0 items-center gap-3 justify-between">
                      <button
                        type="button"
                        onClick={() => onCreateTask({ occurrence })}
                        className="cursor-pointer rounded-lg py-1 text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        Create task
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit({ occurrence })}
                        aria-label="Edit entry"
                        className="cursor-pointer rounded-lg py-1 text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  <p className="whitespace-pre-wrap wrap-break-words text-sm text-primary">
                    {occurrence.evidence}
                  </p>

                  {(behaviors.length > 0 ||
                    occurrence.exposureTaskCount > 0) && (
                    <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-2">
                      <div className="min-w-0 flex-1 basis-48">
                        <button
                          type="button"
                          aria-expanded={areBehaviorsExpanded}
                          aria-controls={
                            areBehaviorsExpanded
                              ? `safety-behaviors-${occurrence.id}`
                              : undefined
                          }
                          onClick={() =>
                            setExpandedBehaviorsOccurrenceId((current) =>
                              current === occurrence.id ? null : occurrence.id,
                            )
                          }
                          className={cn(
                            "cursor-pointer rounded-lg text-xs font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                            behaviors.length ? "block" : "hidden",
                          )}
                        >
                          {areBehaviorsExpanded
                            ? "Hide safety behaviors"
                            : `Show safety behaviors (${behaviors.length})`}
                        </button>

                        <AnimatePresence initial={false}>
                          {areBehaviorsExpanded && (
                            <motion.div
                              key={`safety-behaviors-${occurrence.id}`}
                              id={`safety-behaviors-${occurrence.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-1 py-2">
                                {behaviors.length === 0 ? (
                                  <p className="text-xs text-muted">
                                    No safety behaviors recorded for this entry.
                                  </p>
                                ) : (
                                  <ul className="list-disc space-y-1 pl-4 text-sm text-muted">
                                    {behaviors.map((behavior) => (
                                      <li
                                        key={behavior}
                                        className="wrap-break-words"
                                      >
                                        {behavior}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {occurrence.exposureTaskCount > 0 && (
                        <span className="ml-auto rounded-full border border-subtle bg-surface px-2.5 py-1 text-2xs text-muted">
                          {occurrence.exposureTaskCount}{" "}
                          {occurrence.exposureTaskCount === 1
                            ? "exposure task"
                            : "exposure tasks"}
                        </span>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
