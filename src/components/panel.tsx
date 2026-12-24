type PanelProps = {
  id?: string;
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export default function Panel({ id, title, count, action, children }: PanelProps) {
  return (
    <section id={id} className="rounded-2xl border border-white/10 bg-[#1A1A1A]">
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-4 sm:px-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          {title}
          {count !== undefined && count > 0 && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-gray-300">
              {count}
            </span>
          )}
        </h2>
        {action}
      </div>
      <div className="p-2 sm:p-3">{children}</div>
    </section>
  );
}