"use client";

import { useState } from "react";
import { ShoppingBag, MessageCircle, Plus, Minus } from "lucide-react";
import { formatPrice, buildWhatsAppUrl } from "@/lib/utils";

interface Vendor {
  id: string;
  shop_name: string;
  slug: string;
  whatsapp_number: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
}

interface Props {
  vendor: Vendor;
  products: Product[];
}

export default function ShopClient({ vendor, products }: Props) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  function change(id: string, delta: number) {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  }

  const cartItems = products.filter((p) => (quantities[p.id] ?? 0) > 0);

  const total = cartItems.reduce(
    (sum, p) => sum + p.price * (quantities[p.id] ?? 0),
    0
  );

  const hasItems = cartItems.length > 0;

  function buildMessage(): string {
    const lines = cartItems
      .map((p) => {
        const qty = quantities[p.id];
        const subtotal = p.price * qty;
        return `- ${p.name} x${qty} (${formatPrice(subtotal)})`;
      })
      .join("\n");

    return `Hello, I want to order:\n\n${lines}\n\nTotal: ${formatPrice(total)}`;
  }

  function handleOrder() {
    const url = buildWhatsAppUrl(vendor.whatsapp_number, buildMessage());
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shop header */}
      <header className="bg-white border-b border-gray-100 px-4 py-5 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <ShoppingBag className="text-green-600" size={20} />
          <h1 className="text-xl font-bold text-gray-900">{vendor.shop_name}</h1>
        </div>
        <p className="text-xs text-gray-400">
          Select items and order via WhatsApp
        </p>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-40">
        {products.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <ShoppingBag size={40} className="mx-auto mb-4 opacity-30" />
            <p className="text-sm">No products available yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((p) => {
              const qty = quantities[p.id] ?? 0;
              return (
                <div
                  key={p.id}
                  className={`bg-white border rounded-2xl overflow-hidden shadow-sm transition-all ${
                    qty > 0 ? "border-green-300 ring-1 ring-green-200" : "border-gray-200"
                  }`}
                >
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-44 object-cover"
                    />
                  )}
                  <div className="p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">
                        {p.name}
                      </p>
                      <p className="text-green-600 font-bold text-base mt-0.5">
                        {formatPrice(p.price)}
                      </p>
                    </div>
                    {/* Quantity control */}
                    <div className="flex items-center gap-2">
                      <button
                        id={`dec-${p.id}`}
                        onClick={() => change(p.id, -1)}
                        disabled={qty === 0}
                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-400 hover:text-green-600 disabled:opacity-30 transition"
                      >
                        <Minus size={14} />
                      </button>
                      <span
                        id={`qty-${p.id}`}
                        className={`w-6 text-center text-sm font-bold ${
                          qty > 0 ? "text-green-600" : "text-gray-400"
                        }`}
                      >
                        {qty}
                      </span>
                      <button
                        id={`inc-${p.id}`}
                        onClick={() => change(p.id, 1)}
                        className="w-8 h-8 rounded-full bg-green-600 hover:bg-green-700 flex items-center justify-center text-white transition"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky cart bar */}
      {hasItems && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-lg">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-gray-500">
                  {cartItems.length} item{cartItems.length !== 1 ? "s" : ""} selected
                </p>
                <p className="text-base font-bold text-gray-900">
                  Total: {formatPrice(total)}
                </p>
              </div>
              <button
                id="order-whatsapp-btn"
                onClick={handleOrder}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-3 rounded-xl text-sm transition shadow-sm"
              >
                <MessageCircle size={17} />
                Order on WhatsApp
              </button>
            </div>

            {/* Mini order summary */}
            <div className="text-xs text-gray-400 space-y-0.5">
              {cartItems.map((p) => (
                <div key={p.id} className="flex justify-between">
                  <span>
                    {p.name} ×{quantities[p.id]}
                  </span>
                  <span className="text-gray-600 font-medium">
                    {formatPrice(p.price * quantities[p.id])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
