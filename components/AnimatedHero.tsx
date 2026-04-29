"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, MessageCircle, ShoppingBag,
  Zap, Link2, Smartphone, ImageIcon, Store, Package,
} from "lucide-react";

/* ─── Animated order demo ────────────────────────── */
type Step = "idle" | "select" | "message";

const PRODUCTS = [
  { id: "a", name: "Jollof Rice",   price: 2500, emoji: "🍛" },
  { id: "b", name: "Chicken Suya",  price: 1800, emoji: "🍗" },
  { id: "c", name: "Zobo Drink",    price: 500,  emoji: "🧃" },
];

function fmt(n: number) {
  return `₦${n.toLocaleString("en-NG")}`;
}

function OrderDemo() {
  const [qtys, setQtys]   = useState<Record<string, number>>({ a: 0, b: 0, c: 0 });
  const [step, setStep]   = useState<Step>("idle");
  const [msgLines, setMsgLines] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;

    async function run() {
      await wait(600);
      if (!alive) return;

      // Select quantities one by one
      setStep("select");
      await wait(500);
      if (!alive) return; setQtys(q => ({ ...q, a: 1 }));
      await wait(550);
      if (!alive) return; setQtys(q => ({ ...q, a: 2 }));
      await wait(550);
      if (!alive) return; setQtys(q => ({ ...q, b: 1 }));
      await wait(550);
      if (!alive) return; setQtys(q => ({ ...q, c: 2 }));
      await wait(700);

      // Build WhatsApp message line by line
      if (!alive) return;
      setStep("message");
      const lines = [
        "Hello, I want to order:",
        "",
        "- Jollof Rice x2 (₦5,000)",
        "- Chicken Suya x1 (₦1,800)",
        "- Zobo Drink x2 (₦1,000)",
        "",
        "Total: ₦7,800",
      ];
      for (const line of lines) {
        if (!alive) return;
        setMsgLines(prev => [...prev, line]);
        await wait(220);
      }

      await wait(2200);

      // Reset
      if (!alive) return;
      setStep("idle");
      setQtys({ a: 0, b: 0, c: 0 });
      setMsgLines([]);

      await wait(800);
      if (alive) run();
    }

    run();
    return () => { alive = false; };
  }, []);

  const total = PRODUCTS.reduce((s, p) => s + p.price * (qtys[p.id] ?? 0), 0);

  return (
    <div className="w-full max-w-sm flex-shrink-0">
      {/* Order card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
          <ShoppingBag size={15} className="text-green-600" />
          <span className="font-bold text-gray-800 text-sm">Mama Titi&apos;s Kitchen</span>
          <span className="ml-auto text-xs text-gray-400">Select & order</span>
        </div>

        {/* Products */}
        <div className="divide-y divide-gray-50">
          {PRODUCTS.map(p => {
            const q = qtys[p.id] ?? 0;
            return (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xl">{p.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{p.name}</p>
                  <p className="text-xs text-green-600 font-semibold">{fmt(p.price)}</p>
                </div>
                {/* Qty display */}
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 text-xs">−</div>
                  <motion.span
                    key={q}
                    initial={{ scale: 1.4 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`w-5 text-center text-sm font-bold ${q > 0 ? "text-green-600" : "text-gray-300"}`}
                  >
                    {q}
                  </motion.span>
                  <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs">+</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total + WhatsApp button */}
        <AnimatePresence>
          {total > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-100"
            >
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-xs text-gray-500">Total</span>
                <span className="text-sm font-extrabold text-gray-900">{fmt(total)}</span>
              </div>
              <div className="px-4 pb-4">
                <div className="flex items-center justify-center gap-2 bg-green-500 rounded-xl py-2.5">
                  <MessageCircle size={14} className="text-white" />
                  <span className="text-white text-xs font-bold">Order on WhatsApp</span>
                  <Zap size={12} className="text-yellow-300" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* WhatsApp message preview */}
      <AnimatePresence>
        {step === "message" && msgLines.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-3 bg-[#e9f7ef] border border-green-100 rounded-2xl px-4 py-3 shadow-sm"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-green-700">WhatsApp message</span>
            </div>
            <div className="font-mono text-[11px] text-gray-700 leading-relaxed space-y-0.5">
              {msgLines.map((line, i) => (
                <div key={i}>{line || <>&nbsp;</>}</div>
              ))}
              {/* Blinking cursor */}
              <span className="inline-block w-1.5 h-3.5 bg-green-500 align-middle animate-pulse ml-0.5" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function wait(ms: number) { return new Promise(r => setTimeout(r, ms)); }

/* ─── Feature pills ─────────────────────────────── */
const pills = [
  { icon: Store,      label: "Instant shop" },
  { icon: Package,    label: "Product photos" },
  { icon: Link2,      label: "Shareable link" },
  { icon: Smartphone, label: "Mobile-first" },
  { icon: ImageIcon,  label: "Sold-out flags" },
  { icon: Zap,        label: "No checkout" },
];

/* ─── Main export ───────────────────────────────── */
export default function AnimatedHero() {
  return (
    <section
      className="relative min-h-screen flex flex-col"
      style={{
        background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 45%, #f0fdfa 100%)",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Subtle static grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle, #16a34a 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          backgroundAttachment: "fixed",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex-1 flex items-center px-4">
        <div className="max-w-5xl mx-auto w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-16 py-8">

          {/* ── Left: text ── */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-green-50 border border-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5"
            >
              <CheckCircle2 size={12} /> Free for small vendors
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-[3.2rem] font-extrabold leading-[1.1] tracking-tight text-gray-900 mb-4"
            >
              Sell anything.<br />
              Orders straight to{" "}
              <span className="text-green-600">WhatsApp.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-gray-500 text-base sm:text-lg leading-relaxed mb-7 max-w-md mx-auto lg:mx-0"
            >
              Create your shop, add products, share one link. Customers browse and
              order directly to your WhatsApp — no checkout, no payment system.
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start mb-8"
            >
              <Link
                href="/signup"
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 active:scale-[0.97] text-white font-bold px-7 py-3.5 rounded-xl transition shadow-md text-sm w-full sm:w-auto justify-center"
              >
                Create your shop <ArrowRight size={15} />
              </Link>
              <Link href="/login" className="text-sm text-gray-500 hover:text-gray-800 transition">
                Already have one? Log in →
              </Link>
            </motion.div>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-sm mx-auto lg:mx-0"
            >
              {pills.map((f, i) => (
                <motion.div
                  key={f.label}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 + i * 0.05 }}
                  className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-2 shadow-sm"
                >
                  <f.icon size={13} className="text-green-600 flex-shrink-0" />
                  <span className="text-xs font-medium text-gray-700">{f.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: order demo ── */}
          <OrderDemo />
        </div>
      </div>
    </section>
  );
}
