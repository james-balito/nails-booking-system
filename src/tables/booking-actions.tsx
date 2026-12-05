import { useState, useRef, useEffect } from "react";
import type { Booking } from "../interfaces/interface";

export type ActionLoading = {
  type: "view" | "edit" | "delete";
  id: string;
} | null;

type Props = {
  booking: Booking;
  actionLoading: ActionLoading;
  onView: (b: Booking) => void;
  onEdit: (b: Booking) => void;
  onDelete: (b: Booking) => void;
};

function Spinner({ className }: { className: string }) {
  return (
    <svg
      className={`animate-spin h-3 w-3 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export function BookingActions({
  booking,
  actionLoading,
  onView,
  onEdit,
  onDelete,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isLoading = (type: "view" | "edit" | "delete") =>
    actionLoading?.type === type && actionLoading.id === booking.id;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menu and trigger action
  const handleAction = (action: () => void) => {
    setIsOpen(false);
    action();
  };

  const itemBase =
    "w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center gap-2 disabled:opacity-50";

  const btnBase =
    "px-3 py-2 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 flex-1 sm:flex-none";

  return (
    <>
      {/* =========================================
          MOBILE VIEW: Show all buttons
          ========================================= */}
      <div className="flex xl:hidden justify-start gap-2 w-full mt-2">
        <button
          onClick={() => onView(booking)}
          disabled={isLoading("view")}
          className={`${btnBase} bg-white/5 hover:bg-white/10 text-white`}
        >
          {isLoading("view") ? <Spinner className="text-white" /> : "View"}
        </button>

        <button
          onClick={() => onEdit(booking)}
          disabled={isLoading("edit")}
          className={`${btnBase} bg-[#FF007F]/10 hover:bg-[#FF007F]/20 text-[#FF007F]`}
        >
          {isLoading("edit") ? <Spinner className="text-[#FF007F]" /> : "Edit"}
        </button>

        <button
          onClick={() => onDelete(booking)}
          disabled={isLoading("delete")}
          className={`${btnBase} bg-red-500/10 hover:bg-red-500/20 text-red-400`}
        >
          {isLoading("delete") ? <Spinner className="text-red-400" /> : "Delete"}
        </button>
      </div>

      {/* =========================================
          DESKTOP VIEW: Show Ellipsis Dropdown
          ========================================= */}
      <div className="hidden sm:hidden xl:flex relative justify-end" ref={menuRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg text-gray-400 hover:text-white transition-colors"
          aria-label="Open actions menu"
          aria-expanded={isOpen}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-ellipsis preview-icon"
          >
            <circle cx="12" cy="12" r="1" />
            <circle cx="19" cy="12" r="1" />
            <circle cx="5" cy="12" r="1" />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-32 bg-[#1A1A1A] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 flex flex-col py-1">
            <button
              onClick={() => handleAction(() => onView(booking))}
              disabled={isLoading("view")}
              className={`${itemBase} text-white hover:bg-white/5`}
            >
              {isLoading("view") ? <Spinner className="text-white" /> : "View"}
            </button>

            <button
              onClick={() => handleAction(() => onEdit(booking))}
              disabled={isLoading("edit")}
              className={`${itemBase} text-[#FF007F] hover:bg-[#FF007F]/10`}
            >
              {isLoading("edit") ? (
                <Spinner className="text-[#FF007F]" />
              ) : (
                "Edit"
              )}
            </button>

            <div className="h-px w-full bg-white/5 my-1" />

            <button
              onClick={() => handleAction(() => onDelete(booking))}
              disabled={isLoading("delete")}
              className={`${itemBase} text-red-400 hover:bg-red-500/10`}
            >
              {isLoading("delete") ? (
                <Spinner className="text-red-400" />
              ) : (
                "Delete"
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}