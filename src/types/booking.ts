// For gallery booking selection
export type BookingIntent = {
  target: "Selection" | "BespokeSelection" | "Removal" | "Custom";
  serviceName?: string;
  serviceSlug?: string;
  nonce: number;
};

// For Another CLient Choice Services
export type ClientServiceChoice = "collection" | "custom" | "removal";

export type AdditionalClient = {
  id: string;
  ig_username: string;
  custom_image: File[] | null;
  design_id: string | null;
  services: ClientServiceChoice[];
  ig_confirmed: boolean;
};

export type BookingScreen =
  | "Selection"
  | "BespokeSelection"
  | "Removal"
  | "Custom"
  | "Form"
  | null;

export type Notice = {
  tone: "error" | "info" | "success";
  title: string;
  message: string;
};