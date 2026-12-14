import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  listDesigns,
  setDesignActive,
  hardDeleteDesign,
} from "../../../api/designs";
import type { Design } from "../../../interfaces/interface";
import Header from "../../../components/header";
import { Image } from "lucide-react";
import TableList from "@/components/data-table";
import { DesignTable } from "@/tables/design";
import { toast } from "../../../lib/toast";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function Index() {
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<Design[]>([]);

  // Server-side pagination state
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0); // 0-indexed for Supabase
  const [pageSize, setPageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [includeInactive, setIncludeInactive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Design | null>(null);

  // 👇 Derived UI pagination values (1-indexed for display)
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const currentPage = page + 1;

  // 👇 Helper to generate page numbers with ellipses
  const getPageNumbers = () => {
    if (totalPages <= 5)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, "...", totalPages];
    if (currentPage >= totalPages - 2)
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  // 👇 Convert 1-indexed UI click back to 0-indexed Supabase page
  const goTo = (targetPage: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(Math.min(Math.max(1, targetPage), totalPages) - 1);
  };

  const reload = useMemo(
    () => async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, count } = await listDesigns({
          includeInactive,
          search,
          page,
          pageSize,
        });
        setDesigns(data);
        setCount(count);
      } catch (e: any) {
        setError(e.message ?? "Failed to load designs.");
      } finally {
        setLoading(false);
      }
    },
    [includeInactive, search, page, pageSize],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(0); // Reset to first page on search
      setSearch(searchDraft);
    }, 250);
    return () => clearTimeout(t);
  }, [searchDraft]);

  async function handleToggleActive(d: Design) {
    setBusyId(d.id);
    try {
      const updated = await setDesignActive(d.id, !d.is_active);
      setDesigns((prev) =>
        prev.map((x) => (x.id === updated.id ? updated : x)),
      );
    } catch (e: any) {
      // Error is toasted by the API
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(d: Design) {
    setBusyId(d.id);
    try {
      await hardDeleteDesign(d.id);
      toast.success("Design Deleted", `"${d.title}" has been removed.`);
      setConfirmDelete(null);
      // Step back a page if we just deleted the last item on it
      if (designs.length === 1 && page > 0) setPage(page - 1);
      else reload();
    } catch (e: any) {
      toast.error("Delete failed", e.message ?? "Could not delete design.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <Header
            icon={<Image className={`h-8 w-8`} />}
            header="Nail Designs"
            description="Manage the design sets shown and choosing sets by your next client."
          />
          <button
            onClick={() => navigate("create")}
            className="px-5 py-3 rounded-xl bg-[#FF007F] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#ff1a8c] transition-all"
          >
            + Add Design
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Search by title…"
            className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF007F]"
          />
          <label className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-black/50 text-sm text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => {
                setIncludeInactive(e.target.checked);
                setPage(0); // Reset to first page on filter change
              }}
              className="accent-[#FF007F]"
            />
            Show hidden
          </label>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading designs...
          </div>
        ) : (
          <TableList
            {...DesignTable}
            data={designs}
            onShowHide={handleToggleActive}
            onEdit={(d) => navigate(`${d.id}/edit`)}
            onDelete={(d) => setConfirmDelete(d)}
            useDropdown={true}
            showIndex={false}
            emptyTableMessage="No designs found."
          />
        )}

        {/* 👇 NEW PAGINATION */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-4 border-t border-white/10">
               <label className="flex items-center gap-2 text-sm text-gray-400">
              Show
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-white/10 bg-black px-2 py-1 text-white focus:border-[#FF007F] focus:outline-none"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              of {count} designs
            </label>

            <Pagination className="mx-0 w-auto order-1 sm:order-2">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page > 0) setPage(page - 1);
                    }}
                    className={
                      page === 0 ? "pointer-events-none opacity-50" : ""
                    }
                  />
                </PaginationItem>

                {getPageNumbers().map((num, index) => (
                  <PaginationItem key={index}>
                    {num === "..." ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        href="#"
                        isActive={currentPage === num}
                        className={
                          currentPage === num
                            ? "border-[#FF007F] bg-[#FF007F] text-white hover:bg-[#ff1a8c] hover:text-white" // Active
                            : "border-white/10 bg-black text-gray-400 hover:bg-white/10 hover:text-white" // Inactive
                        }
                        onClick={goTo(num as number)}
                      >
                        {num}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page < totalPages - 1) setPage(page + 1);
                    }}
                    className={
                      page >= totalPages - 1
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setConfirmDelete(null)}
          />
          <div className="relative w-full max-w-sm bg-[#1A1A1A] border border-white/10 rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-white mb-2">
              Delete this design?
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              This action is permanent. Existing bookings will keep their
              record, but the design link will be removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={busyId === confirmDelete.id}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all disabled:opacity-50"
              >
                {busyId === confirmDelete.id ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
