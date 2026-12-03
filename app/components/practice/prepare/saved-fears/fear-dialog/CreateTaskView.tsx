import type { Occurrence } from "@/app/lib/zod/occurrence-schema";

type Props = {
  occurrence: Occurrence;
};

export default function CreateTaskView({ occurrence }: Props) {
  return (
    <div className="modal-scrollbar min-h-0 overflow-y-auto">
      <section className="space-y-2 rounded-xl bg-modal-section p-4">
        <h3 className="text-xs font-medium text-primary">Selected situation</h3>
        <p className="text-sm wrap-break-words whitespace-pre-wrap text-primary">
          {occurrence.evidence}
        </p>
      </section>
    </div>
  );
}
