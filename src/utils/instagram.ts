export const IG_RE = /^[A-Za-z0-9._]{1,30}$/;

export const cleanIg = (value?: string | null) =>
  (value ?? "").trim().replace(/^@+/, "");
