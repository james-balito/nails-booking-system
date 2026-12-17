export interface Service {
  id: string;
  name: string;
  slug: string;
  service_description: string;
  description: string;
  parent_id: string | null;
  is_active: boolean;
  requires_design: boolean;
  allows_custom_upload: boolean;
}
