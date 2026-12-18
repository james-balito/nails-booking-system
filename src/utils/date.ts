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

