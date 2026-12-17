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

export const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + parseInt(m[2], 10);
};

export const to12Hour = (time24: string): string => {
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
};


export const sortTimes = (list: string[]) =>
  [...list].sort((a, b) => toMinutes(a) - toMinutes(b));

export const fmt = (d: string, opts: Intl.DateTimeFormatOptions) =>
  parseDate(d).toLocaleDateString("en-US", opts);

export const todayISO = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};