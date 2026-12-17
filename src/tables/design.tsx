import type {Design } from "../interfaces/design";
import type { ColumnDef } from "@/interfaces/data-table";
export const DesignTable: {
  columns: ColumnDef<Design>[];
  actions: (design: Design) => ("view" | "show" | "hide" | "edit" | "delete")[];
} = {
  columns: [
    {
      key: "image_url",
      label: "Design",
      render: (_, design) => (
        <div className="w-16 h-20 md:w-14 md:h-18 rounded-lg overflow-hidden bg-black shrink-0">
          <img
            src={design.image_url}
            alt={design.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      ),
    },
    {
      key: "title",
      label: "Nail Title",
      // 👇 value is the first arg, item is the second
      render: (title) => <p className="block text-white">{title}</p>,
    },
    {
      key: "shape",
      label: "Shape",
      render: (shape) => (
        <p className="text-sm text-gray-300 font-medium">{shape}</p>
      ),
    },
    {
      key: "colors",
      label: "Color",
      render: (colors) => (
        <p className="text-sm text-gray-300 font-medium">
          {" "}
          {Array.isArray(colors) ? colors.join(", ") : colors}
        </p>
      ),
    },
    {
      key: "designs",
      label: "Designs",
      render: (designs) => {
        if (!Array.isArray(designs))
          return (
            <p className="text-sm text-gray-300 font-medium">
              {designs || "—"}
            </p>
          );

        const visible = designs.slice(0, 2);
        const remaining = designs.length - 2;

        return (
          <p className="text-sm text-gray-300 font-medium">
            {visible.join(", ")}
            {remaining > 0 && (
              <span className="text-[#FF007F] text-xs font-semibold ml-1">
                ...
              </span>
            )}
          </p>
        );
      },
    },
    {
      key: "is_active",
      label: "Status",
      // 👇 value is the first arg. No curly braces for JSX!
      render: (is_active) => (
        <p
          className={`text-xs font-medium ${is_active ? "px-3 py-0.5 rounded-lg border border-green-600 bg-green-700/30 text-green-400" : "px-2 py-0.5 rounded-lg border border-red-800 bg-red-500/20 text-red-400"}`}
        >
          {is_active ? "Active" : "Inactive"}
        </p>
      ),
    },
  ],
  actions: (design) => [
    design.is_active ? "hide" : "show",
    "view",
    "edit",
    "delete",
  ],
};
