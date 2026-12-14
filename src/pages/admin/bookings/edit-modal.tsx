import { CircleX, LoaderCircle } from "lucide-react";
import Modal from "../../../components/ui/modal";

interface BookingEditModalProps {
  editForm: any;
  setEditForm: (val: any) => void;
  isSaving: boolean;
  onClose: () => void;
  onSave: () => void;
  labelCls: string;
  fieldCls: string;
  statusTone: (status: string) => string;
  ring: string;
}

export default function BookingEditModal({
  editForm,
  setEditForm,
  isSaving,
  onClose,
  onSave,
  labelCls,
  fieldCls,
  statusTone,
  ring
}: BookingEditModalProps) {
  return (
    <Modal label="Edit booking" onClose={onClose}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Edit booking</h2>
        <CircleX onClick={onClose} className ={`text-white hover:text-white/70 transition-all duration-300`} />
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="edit-date" className={labelCls}>
            Date
          </label>
          <input
            id="edit-date"
            type="date"
            value={editForm.date}
            onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
            className={`${fieldCls} [color-scheme:dark]`}
          />
        </div>
        <div>
          <label htmlFor="edit-time" className={labelCls}>
            Time
          </label>
          <input
            id="edit-time"
            type="text"
            value={editForm.time}
            placeholder="e.g., 2:00 PM"
            onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
            className={fieldCls}
          />
        </div>
        <div>
          <label htmlFor="edit-notes" className={labelCls}>
            Notes
          </label>
          <textarea
            id="edit-notes"
            rows={3}
            value={editForm.notes}
            onChange={(e) =>
              setEditForm({ ...editForm, notes: e.target.value })
            }
            className={`${fieldCls} resize-none`}
          />
        </div>
        <div>
          <label htmlFor="edit-status" className={labelCls}>
            Status
          </label>
          <select
            id="edit-status"
            value={editForm.status}
            onChange={(e) =>
              setEditForm({ ...editForm, status: e.target.value })
            }
            className={`${fieldCls} ${statusTone(editForm.status)}`}
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          onClick={onClose}
          className={`flex-1 rounded-xl border border-white/10 py-3 font-semibold text-white hover:bg-white/5 ${ring}`}
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF007F] py-3 font-bold text-white hover:bg-[#ff1a8c] disabled:opacity-50 ${ring}`}
        >
          {isSaving ? (
            <>
              <LoaderCircle/> Saving…
            </>
          ) : (
            "Save changes"
          )}
        </button>
      </div>
    </Modal>
  );
}
