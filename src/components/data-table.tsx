import gsap from "gsap";
import { Eye, Pencil, Trash2, Ellipsis, Plus, EyeOff } from "lucide-react";
import { Fragment, useLayoutEffect, useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TableListProps } from "@/interfaces/data-table";
import type { LucideIcon } from "lucide-react";

const ACTION_CONFIG: Record<string, { icon: LucideIcon; color: string }> = {
  view: { icon: Eye, color: "text-blue-400" },
  edit: { icon: Pencil, color: "text-amber-400" },
  delete: { icon: Trash2, color: "text-red-400" },
  show: { icon: Eye, color: "text-gray-400" },
  hide: { icon: EyeOff, color: "text-gray-400" },
};

const iconBtn =
  "cursor-pointer rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]";

export default function TableList<T extends { id?: string | number }>({
  columns = [],
  data = [],
  actions = [],
  onView,
  onEdit,
  onDelete,
  onShowHide,
  showIndex = true,
  indexLabel = "No.",
  indexStartFrom = 1,
  emptyTableMessage = "No data available",
  showActionColumn = true,
  useDropdown = false,
}: TableListProps<T>) {
  const root = useRef<HTMLDivElement>(null);

  // 👇 1. Added show and hide to the handlers
  const handlers: Record<string, ((item: T) => void) | undefined> = {
    view: onView,
    edit: onEdit,
    delete: onDelete,
    show: onShowHide,
    hide: onShowHide,
  };

  // Fade rows/cards in, unless the user prefers reduced motion
  useLayoutEffect(() => {
    if (
      !data.length ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-row]",
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.03, ease: "power2.out" },
      );
    }, root);
    return () => ctx.revert();
  }, [data]);

  const renderCell = (column: (typeof columns)[number], item: T) =>
    column.render
      ? column.render(item[column.key as keyof T], item)
      : ((item[column.key as keyof T] as React.ReactNode) ?? "—");

  // 👇 2. renderActions now takes `item` and calculates actions INSIDE the function
  const renderActions = (item: T) => {
    const rowActions = typeof actions === "function" ? actions(item) : actions;
    const validActions = rowActions.filter(
      (a) => handlers[a] && ACTION_CONFIG[a],
    );

    if (validActions.length === 0) return null;

    if (
      useDropdown &&
      !(validActions.length === 1 && validActions[0] === "view")
    ) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                aria-label="Row actions"
                className={`${iconBtn} text-gray-400 hover:text-white`}
              >
                <Ellipsis className="h-4 w-4" />
              </button>
            }
          />
          <DropdownMenuContent
            className="w-40 border-white/10 bg-[#1A1A1A] text-gray-300"
            align="end"
          >
            <DropdownMenuGroup>
              {validActions.map((action, i) => {
                const { icon: Icon, color } = ACTION_CONFIG[action];
                return (
                  <Fragment key={action}>
                    {action === "delete" && i > 0 && (
                      <DropdownMenuSeparator className="bg-white/10" />
                    )}
                    <DropdownMenuItem
                      onClick={() => handlers[action]?.(item)}
                      className={`cursor-pointer capitalize focus:bg-white/5 ${color}`}
                    >
                      <Icon className={`mr-2 h-4 w-4 ${color}`} />
                      {action}
                    </DropdownMenuItem>
                  </Fragment>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <div className="flex items-center justify-end gap-1">
        {validActions.map((action) => {
          const { icon: Icon, color } = ACTION_CONFIG[action];
          return (
            <button
              key={action}
              onClick={() => handlers[action]?.(item)}
              aria-label={action}
              className={`${iconBtn} ${color}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
    );
  };

  // ── Empty state ──────────────────────────────────────────────────────────
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0A0A0A] px-6 py-16 text-center">
        {typeof emptyTableMessage === "string" ? (
          <p className="text-sm text-gray-400">{emptyTableMessage}</p>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-gray-400">
              {emptyTableMessage.icon}
            </div>
            <div>
              <h3 className="mb-1 text-sm font-semibold text-white">
                {emptyTableMessage.title}
              </h3>
              <p className="text-sm text-gray-400">
                {emptyTableMessage.description}
              </p>
            </div>
            <button
              onClick={() => emptyTableMessage.onActionClick?.()}
              className="mt-1 flex items-center gap-1.5 rounded-lg bg-[#FF007F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#ff1a8c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add {emptyTableMessage.buttonText ?? "Item"}
            </button>
          </div>
        )}
      </div>
    );
  }

  const th =
    "px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 lg:px-6";
  const td = "px-3 py-3.5 text-sm text-gray-300 lg:px-6 lg:py-4";

  return (
    <div ref={root}>
      {/* Phones: one card per row */}
      <ul className="space-y-3 md:hidden">
        {data.map((item, index) => (
          <li
            key={item.id ?? index}
            data-row
            className="rounded-xl border border-white/10 bg-[#1A1A1A] p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500">
                {showIndex ? `#${indexStartFrom + index}` : ""}
              </span>
              {renderActions(item)}
            </div>
            <dl className="space-y-2">
              {columns.map((column) => (
                <div
                  key={column.key.toString()}
                  className="flex items-start justify-between gap-4"
                >
                  <dt className="shrink-0 text-xs uppercase tracking-wider text-gray-500">
                    {column.label}
                  </dt>
                  <dd className="min-w-0 break-words text-right text-sm text-gray-300">
                    {renderCell(column, item)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* Tablet and up: regular table */}
      <div className="hidden overflow-x-auto rounded-xl border border-white/10 bg-[#0A0A0A] md:block">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-white/10 bg-[#1A1A1A]">
              {showIndex && <th className={`${th} w-14`}>{indexLabel}</th>}
              {columns.map((column) => (
                <th
                  key={column.key.toString()}
                  className={`${th} ${column.className || ""}`}
                >
                  {column.label}
                </th>
              ))}
              {/* 👇 3. Check if ANY row has actions to render the header */}
              {showActionColumn && data.some((item) => {
                const rowActions =
                  typeof actions === "function" ? actions(item) : actions;
                return rowActions.some((a) => handlers[a] && ACTION_CONFIG[a]);
              }) && <th className={`${th} w-20 text-right`}>Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.map((item, index) => (
              <tr
                key={item.id ?? index}
                data-row
                className="transition-colors hover:bg-white/[0.03]"
              >
                {showIndex && (
                  <td className={`${td} font-medium text-gray-500`}>
                    {indexStartFrom + index}
                  </td>
                )}
                {columns.map((column) => (
                  <td
                    key={column.key.toString()}
                    className={`${td} ${column.className || ""}`}
                  >
                    {renderCell(column, item)}
                  </td>
                ))}
                {/* 👇 4. Render actions for the row */}
                {showActionColumn && <td className={`${td} text-right`}>{renderActions(item)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}