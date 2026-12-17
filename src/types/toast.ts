export type NoticeTone = "error" | "info" | "success";

export type Notice = {
  tone: NoticeTone;
  title: string;
  message: string;
};

export type ToastListener = (notice: Notice | null) => void;