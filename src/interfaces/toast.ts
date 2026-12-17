export interface ToastItem {
  id: string; // 👈 Unique ID for each toast
  variant: "success" | "error" | "info" | "warning";
  header?: string | null;
  description?: string | null;
  icon?: React.ReactNode;
}

export interface ToastContainerProps {
  toasts: ToastItem[];
  onClose: (id: string) => void;
}


