import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, ArrowRight, CheckCircle } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <header className="border-b border-gray-100 px-4 py-3 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <ShoppingBag className="text-green-600" size={22} />
          <span className="font-bold text-lg text-gray-900">Ordify</span>
        </div>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg transition"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg transition font-medium"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1 rounded-full mb-6">
          <CheckCircle size={13} /> Free for small vendors
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight max-w-2xl">
          Sell anything via{" "}
          <span className="text-green-600">WhatsApp</span>
        </h1>
        <p className="mt-5 text-gray-500 max-w-lg text-base sm:text-lg">
          Create your shop page in minutes. Customers browse your products and
          send a pre-filled WhatsApp order — no app downloads, no payment
          systems.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 items-center">
          <Link
            href="/signup"
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition shadow-sm"
          >
            Create your shop <ArrowRight size={16} />
          </Link>
          <Link
            href="/demo-shop"
            className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2 transition"
          >
            See a live example →
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap justify-center gap-3 max-w-xl">
          {[
            "✅ No payment system",
            "📱 Mobile-friendly shop page",
            "🛒 WhatsApp checkout",
            "🔗 Shareable link",
            "🖼️ Product images",
            "⚡ Instant setup",
          ].map((f) => (
            <span
              key={f}
              className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full"
            >
              {f}
            </span>
          ))}
        </div>
      </main>

      <footer className="text-center text-xs text-gray-400 py-6">
        © {new Date().getFullYear()} Ordify · Built with Next.js &amp; Supabase
      </footer>
    </div>
  );
}
