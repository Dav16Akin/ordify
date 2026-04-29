import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch vendor for this user
  const { data: vendor } = await supabase
    .from("vendors")
    .select("*")
    .eq("user_id", user.id)
    .single();

  // If vendor exists, fetch their products
  let products: {
    id: string;
    vendor_id: string;
    name: string;
    price: number;
    image_url: string | null;
    is_sold_out: boolean;
  }[] = [];

  if (vendor) {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("created_at", { ascending: false });
    products = data ?? [];
  }

  return (
    <DashboardClient
      user={{ id: user.id, email: user.email ?? "" }}
      initialVendor={vendor}
      initialProducts={products}
    />
  );
}
