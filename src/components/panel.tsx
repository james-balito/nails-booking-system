export default function Panel({ id, title, count, children }: {
  id?: string; title: string; count?: number; children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#1A1A1A]">
      <h2 className="flex items-center gap-2 border-b border-white/5 px-4 py-4 text-lg font-bold text-white sm:px-5">
        {title}
        {!!count && <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-gray-300">{count}</span>}
      </h2>
      <div className="p-2 sm:p-3">{children}</div>
    </section>
  );
};