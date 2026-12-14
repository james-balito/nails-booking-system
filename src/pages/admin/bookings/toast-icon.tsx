import { AlertTriangle, Check, Info } from "lucide-react";
import type { ToastVariant } from "../../../interfaces/interface";

export const toastIcon = (variant: ToastVariant) => {
  const color = {
    success: "#10b981",
    error: "#ef4444",
    warning: "#eab308",
    info: "#FF007F",
  }[variant];
  const Icon = variant === "success" ? Check : variant === "error" ? AlertTriangle : Info;

  return <Icon size={16} color={color} aria-hidden="true" />;
};