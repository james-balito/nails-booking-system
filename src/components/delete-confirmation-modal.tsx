import { Trash2, Loader2 } from "lucide-react";
import Modal from "../components/ui/modal";
import { ring } from "@/utils/constant";

interface DeleteConfirmationModalProps {
  label: string;
  itemName: string;
  isSaving: boolean;
  onClose: () => void;
  onDelete: () => void;
}

export default function DeleteConfirmationModal({
  label,
  itemName,
  isSaving,
  onClose,
  onDelete,
}: DeleteConfirmationModalProps) {
  return (
    <Modal label={`Delete ${label}?`} size="max-w-sm" onClose={onClose}>
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-red-500/10 text-red-500">
        <Trash2 size={24} aria-hidden="true" />
      </div>
      <h3 className="mb-2 text-xl font-bold text-white">Delete booking?</h3>
      <p className="mb-6 text-sm text-gray-400">
        This permanently deletes the booking for{" "}
        <strong className="text-white">{itemName}</strong>. This can't be
        undone.
      </p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button
          onClick={onClose}
          className={`flex-1 rounded-xl border border-white/10 py-3 font-semibold text-white hover:bg-white/5 ${ring}`}
        >
          Cancel
        </button>
        <button
          onClick={onDelete}
          disabled={isSaving}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-3 font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Deleting…
            </>
          ) : (
            "Yes, delete"
          )}
        </button>
      </div>
    </Modal>
  );
}
