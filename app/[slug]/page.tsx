import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ShopClient from "@/components/ShopClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: vendor } = await supabase
    .from("vendors")
    .select("shop_name")
    .eq("slug", slug)
    .single();

  return {
    title: vendor
      ? `${vendor.shop_name} — Order on WhatsApp`
      : "Shop not found",
    description: vendor
      ? `Browse products from ${vendor.shop_name} and place your order via WhatsApp.`
      : undefined,
  };
}

export default async function ShopPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: vendor } = await supabase
    .from("vendors")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!vendor) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("vendor_id", vendor.id)
    .order("created_at", { ascending: false });

  return <ShopClient vendor={vendor} products={products ?? []} />;
}
