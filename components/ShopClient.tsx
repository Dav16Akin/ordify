"use client";

import { useState } from "react";
import { ShoppingBag, MessageCircle, Plus, Minus } from "lucide-react";
import { formatPrice, buildWhatsAppUrl } from "@/lib/utils";

interface Vendor { id: string; shop_name: string; slug: string; whatsapp_number: string; }
interface Product { id: string; name: string; price: number; image_url: string | null; is_sold_out: boolean; }
interface Props { vendor: Vendor; products: Product[]; }

export default function ShopClient({ vendor, products }: Props) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  function change(id: string, delta: number) {
    setQuantities(prev => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  }

  const cartItems = products.filter(p => (quantities[p.id] ?? 0) > 0);
  const total = cartItems.reduce((sum, p) => sum + p.price * (quantities[p.id] ?? 0), 0);
  const hasItems = cartItems.length > 0;

  // Grid layout if any product has an image; list otherwise
  const useGrid = products.some(p => p.image_url);

  function buildMessage() {
    const lines = cartItems
      .map(p => `- ${p.name} x${quantities[p.id]} (${formatPrice(p.price * quantities[p.id])})`)
      .join("\n");
    return `Hello, I want to order:\n\n${lines}\n\nTotal: ${formatPrice(total)}`;
  }

  function handleOrder() {
    window.open(buildWhatsAppUrl(vendor.whatsapp_number, buildMessage()), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-center gap-2">
          <ShoppingBag size={18} className="text-green-600" />
          <h1 className="font-bold text-gray-900 text-lg">{vendor.shop_name}</h1>
        </div>
        <p className="text-center text-xs text-gray-400 pb-3">Select items and order via WhatsApp</p>
      </header>

      <main className="max-w-2xl mx-auto px-3 py-5 pb-48">
        {products.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <ShoppingBag size={40} className="mx-auto mb-4 opacity-25" />
            <p className="text-sm">No products available yet.</p>
          </div>
        ) : useGrid ? (
          /* ── Grid layout (products have images) ── */
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {products.map(p => {
              const qty = quantities[p.id] ?? 0;
              const soldOut = p.is_sold_out;
              return (
                <div
                  key={p.id}
                  className={`bg-white rounded-2xl border overflow-hidden shadow-sm flex flex-col transition-all ${
                    soldOut ? "opacity-60 border-gray-200" : qty > 0 ? "border-green-300 ring-1 ring-green-200" : "border-gray-200"
                  }`}
                >
                  {/* Image area */}
                  <div className="relative aspect-square bg-gray-100">
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag size={28} className="text-gray-200" />
                      </div>
                    )}
                    {soldOut && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <span className="text-xs font-bold bg-red-500 text-white px-2 py-1 rounded-full">Sold Out</span>
                      </div>
                    )}
                    {qty > 0 && !soldOut && (
                      <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-[10px] font-bold">{qty}</span>
                      </div>
                    )}
                  </div>

                  {/* Info + controls */}
                  <div className="p-2.5 flex flex-col flex-1">
                    <p className="text-xs font-semibold text-gray-800 leading-tight mb-0.5 line-clamp-2">{p.name}</p>
                    <p className="text-sm font-bold text-green-600 mb-2">{formatPrice(p.price)}</p>

                    {soldOut ? (
                      <div className="mt-auto">
                        <span className="text-xs text-gray-400">Not available</span>
                      </div>
                    ) : qty === 0 ? (
                      <button
                        id={`add-${p.id}`}
                        onClick={() => change(p.id, 1)}
                        className="mt-auto w-full py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition"
                      >
                        <Plus size={12} /> Add
                      </button>
                    ) : (
                      <div className="mt-auto flex items-center justify-between bg-green-50 rounded-lg px-1.5 py-1">
                        <button
                          id={`dec-${p.id}`}
                          onClick={() => change(p.id, -1)}
                          className="w-7 h-7 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-green-400 transition shadow-sm"
                        >
                          <Minus size={12} />
                        </button>
                        <span id={`qty-${p.id}`} className="text-sm font-bold text-green-700 w-6 text-center">{qty}</span>
                        <button
                          id={`inc-${p.id}`}
                          onClick={() => change(p.id, 1)}
                          className="w-7 h-7 rounded-md bg-green-600 hover:bg-green-700 flex items-center justify-center text-white transition shadow-sm"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── List layout (no images) ── */
          <div className="space-y-2.5">
            {products.map(p => {
              const qty = quantities[p.id] ?? 0;
              const soldOut = p.is_sold_out;
              return (
                <div
                  key={p.id}
                  className={`bg-white rounded-2xl border px-4 py-3.5 shadow-sm flex items-center gap-3 transition-all ${
                    soldOut ? "opacity-60 border-gray-200" : qty > 0 ? "border-green-300 ring-1 ring-green-200" : "border-gray-200"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-800 text-sm truncate">{p.name}</p>
                      {soldOut && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">Sold Out</span>
                      )}
                    </div>
                    <p className="text-green-600 font-bold text-base mt-0.5">{formatPrice(p.price)}</p>
                  </div>

                  {soldOut ? (
                    <span className="text-xs text-gray-400 italic">Unavailable</span>
                  ) : qty === 0 ? (
                    <button
                      id={`add-${p.id}`}
                      onClick={() => change(p.id, 1)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition"
                    >
                      <Plus size={13} /> Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button id={`dec-${p.id}`} onClick={() => change(p.id, -1)}
                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-400 hover:text-green-600 transition">
                        <Minus size={14} />
                      </button>
                      <span id={`qty-${p.id}`} className="w-5 text-center text-sm font-bold text-green-700">{qty}</span>
                      <button id={`inc-${p.id}`} onClick={() => change(p.id, 1)}
                        className="w-8 h-8 rounded-full bg-green-600 hover:bg-green-700 flex items-center justify-center text-white transition">
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky cart bar */}
      {hasItems && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-20">
          <div className="max-w-2xl mx-auto px-4 py-3">
            {/* Mini summary */}
            <div className="text-xs text-gray-400 space-y-0.5 mb-3 max-h-20 overflow-y-auto">
              {cartItems.map(p => (
                <div key={p.id} className="flex justify-between">
                  <span>{p.name} ×{quantities[p.id]}</span>
                  <span className="text-gray-600 font-medium">{formatPrice(p.price * quantities[p.id])}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">{cartItems.length} item{cartItems.length !== 1 ? "s" : ""}</p>
                <p className="text-base font-extrabold text-gray-900">{formatPrice(total)}</p>
              </div>
              <button
                id="order-whatsapp-btn"
                onClick={handleOrder}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 active:scale-95 text-white font-bold px-6 py-3 rounded-xl text-sm transition shadow-md"
              >
                <MessageCircle size={17} />
                Order on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
