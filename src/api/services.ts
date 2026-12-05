import supabase from "../config/supabaseClient";
import type { Service } from "../interfaces/interface";


export async function listServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) throw error;
  return data as Service[];
}