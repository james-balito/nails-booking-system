export const pad = (n: number) => String(n).padStart(2, "0");

export const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const isISODate = (s: string | null): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

export const parseDate = (iso: string) => new Date(iso + "T00:00:00");

export const formatFullDate = (iso: string) =>
  parseDate(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });


export const fmt = (d: string, opts: Intl.DateTimeFormatOptions) =>
  parseDate(d).toLocaleDateString("en-US", opts);

export const formatSlot = (date: string, time: string) => {
  if (!date) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
    : date;
  return time ? `${d} at ${time}` : d;
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const shortDate = (iso: string) => formatDate(iso, { weekday: "short", month: "short", day: "numeric" });

export const toDate = (iso: string) => new Date(`${iso}T00:00:00`);
export const formatDate = (iso: string, o: Intl.DateTimeFormatOptions) =>
  toDate(iso).toLocaleDateString("en-PH", o);


export const countdown = (iso: string) => {
  const days = Math.round(
    (toDate(iso).getTime() - toDate(todayISO()).getTime()) / 86_400_000,
  );
  if (days === 0) return "It's today";
  if (days === 1) return "See you tomorrow";
  return `${days} days to go`;
};

export const relLabel = (diff: number) =>
  diff === 0
    ? "Today"
    : diff === 1
      ? "Tomorrow"
      : diff === -1
        ? "Yesterday"
        : diff > 1
          ? `In ${diff} days`
          : `${-diff} days ago`;

export const dayDiff = (iso: string, today: string) =>
  Math.round(
    (parseDate(iso).getTime() - parseDate(today).getTime()) / 86400000,
  );