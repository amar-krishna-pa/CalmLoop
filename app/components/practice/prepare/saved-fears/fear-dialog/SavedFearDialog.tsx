"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import EditOccurrenceForm from "@/app/components/practice/prepare/saved-fears/fear-dialog/occurrences/EditOccurrenceForm";
import type { OccurrenceWithTaskCount } from "@/app/lib/zod/occurrence-schema";
import Modal from "@/app/components/common/Modal";
import EditFearForm from "@/app/components/practice/prepare/saved-fears/fear-dialog/EditFearForm";
import SavedFearDetails from "@/app/components/practice/prepare/saved-fears/fear-dialog/SavedFearDetails";
import CreateTaskForm from "@/app/components/practice/prepare/saved-fears/fear-dialog/CreateTaskForm";
import type { SavedFear } from "@/app/lib/zod/saved-fear-schema";

type Props = {
  fear: SavedFear;
  onClose: () => void;
  onSaved: ({ fear }: { fear: SavedFear }) => void;
};

type View =
  | { name: "details" }
  | { name: "edit" }
  | { name: "occurrence"; occurrence: OccurrenceWithTaskCount }
  | { name: "create-task"; occurrence: OccurrenceWithTaskCount };

const VIEW_TITLES = {
  details: "Fear details",
  edit: "Edit fear",
  occurrence: "Edit entry",
  "create-task": "Create task",
} satisfies Record<View["name"], string>;

export default function SavedFearDialog({ fear, onClose, onSaved }: Props) {
  const [view, setView] = useState<View>({ name: "details" });
  const [occurrences, setOccurrences] = useState<
    OccurrenceWithTaskCount[] | null
  >(null);

  const savingRef = useRef(false);

  function showDetails() {
    setView({ name: "details" });
  }

  function handleSavingChange({ isSaving }: { isSaving: boolean }) {
    savingRef.current = isSaving;
  }

  function renderView() {
    switch (view.name) {
      case "edit":
        return (
          <EditFearForm
            fear={fear}
            onDiscard={showDetails}
            onSavingChange={handleSavingChange}
            onSaved={({ fear: updated }) => {
              onSaved({ fear: updated });
              showDetails();
            }}
          />
        );
      case "occurrence":
        return (
          <EditOccurrenceForm
            key={view.occurrence.id}
            fearId={fear.id}
            occurrence={view.occurrence}
            onDiscard={showDetails}
            onSavingChange={handleSavingChange}
            onSaved={({ occurrence: updated }) => {
              setOccurrences(
                (current) =>
                  current?.map((occurrence) =>
                    occurrence.id === updated.id
                      ? { ...occurrence, ...updated }
                      : occurrence,
                  ) ?? null,
              );
              showDetails();
            }}
          />
        );
      case "create-task":
        return (
          <CreateTaskForm
            fearId={fear.id}
            occurrence={view.occurrence}
            onCancel={showDetails}
            onSaved={({ occurrenceId }) => {
              setOccurrences(
                (current) =>
                  current?.map((occurrence) =>
                    occurrence.id === occurrenceId
                      ? {
                          ...occurrence,
                          exposureTaskCount: occurrence.exposureTaskCount + 1,
                        }
                      : occurrence,
                  ) ?? null,
              );
              showDetails();
            }}
            onSavingChange={handleSavingChange}
          />
        );
      case "details":
        return (
          <SavedFearDetails
            fear={fear}
            occurrences={occurrences}
            onOccurrencesLoaded={setOccurrences}
            onEdit={() => setView({ name: "edit" })}
            onCreateTask={({ occurrence }) =>
              setView({ name: "create-task", occurrence })
            }
            onEditOccurrence={({ occurrence }) =>
              setView({ name: "occurrence", occurrence })
            }
          />
        );
    }
  }

  return (
    <Modal
      title={VIEW_TITLES[view.name]}
      onClose={() => {
        if (savingRef.current) return;

        if (view.name !== "details") showDetails();
        else onClose();
      }}
      size="wide"
      fixedHeight
    >
      <div className="relative flex min-h-0 flex-1 flex-col">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={view.name}
            tabIndex={-1}
            ref={(panel) => panel?.focus({ preventScroll: true })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-0 w-full flex-1 flex-col outline-none"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}
