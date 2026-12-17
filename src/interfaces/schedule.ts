export interface Schedules {
  id: string;
  start_date: string;
  end_date: string;
  is_blocked: boolean;
  custom_times: string[] | null;
  reason: string | null;
}
