import LoadingSpinner from "@/app/components/loaders/LoadingSpinner";

type Props = {
  message: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmOverlay({
  message,
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className="absolute inset-0 z-10 rounded-lg bg-[var(--bg-card)]/95 backdrop-blur-sm border border-subtle flex flex-col items-center justify-center gap-3 px-3">
      <p className="text-xs text-primary">{message}</p>

      <div className="flex items-center gap-5 shrink-0">
        <button
          onClick={onCancel}
          disabled={loading}
          className="cursor-pointer px-2.5 py-1 rounded-lg text-xs text-primary border border-subtle hover:bg-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>

        <button
          onClick={onConfirm}
          disabled={loading}
          className="cursor-pointer px-2.5 py-1 rounded-lg text-xs text-primary border border-danger bg-danger/10 enabled:hover:bg-danger/20 transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="grid">
            <span
              className="col-start-1 row-start-1"
              style={{ visibility: loading ? "hidden" : "visible" }}
            >
              Delete
            </span>
            {loading && (
              <span className="col-start-1 row-start-1 flex items-center justify-center">
                <LoadingSpinner size={12} />
              </span>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
