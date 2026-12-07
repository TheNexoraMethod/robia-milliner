import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The course modules that are on sale (status "open"), in display order.
 * Each is a row in the `seasons` table, managed in Admin → Modules & lessons.
 */
export type CourseModule = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_pence: number;
  currency: string;
  position: number;
};

export async function getOpenModules(): Promise<CourseModule[]> {
  try {
    const { data } = await createAdminClient()
      .from("seasons")
      .select("id, slug, name, description, price_pence, currency, position")
      .eq("status", "open")
      .order("position")
      .order("created_at");
    return (data ?? []) as CourseModule[];
  } catch {
    return []; // database not configured
  }
}

export function formatPrice(pence: number, currency = "gbp") {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: pence % 100 ? 2 : 0,
  }).format(pence / 100);
}
