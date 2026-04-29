import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import AnimatedHero from "@/components/AnimatedHero";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* Fixed nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-green-600" size={20} />
            <span className="font-bold text-gray-900">Ordify</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-gray-900 transition px-2 py-1"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg font-medium transition"
            >
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* All animated content lives in the client component */}
      <AnimatedHero />
    </div>
  );
}
