"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  ShoppingBag, Plus, Pencil, Trash2, ExternalLink,
  LogOut, Loader2, X, Check, Upload, ToggleLeft, ToggleRight,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Vendor {
  id: string; user_id: string; shop_name: string; slug: string; whatsapp_number: string;
}

interface Product {
  id: string; vendor_id: string; name: string; price: number;
  image_url: string | null; is_sold_out: boolean;
}

interface Props {
  user: { id: string; email: string };
  initialVendor: Vendor | null;
  initialProducts: Product[];
}

const ORIGIN =
  typeof window !== "undefined" ? window.location.origin : "https://ordify-ochre.vercel.app";

export default function DashboardClient({ user, initialVendor, initialProducts }: Props) {
  const router = useRouter();
  const supabase = createClient();

  // vendor
  const [vendor, setVendor] = useState<Vendor | null>(initialVendor);
  const [shopName, setShopName] = useState(initialVendor?.shop_name ?? "");
  const [slug, setSlug] = useState(initialVendor?.slug ?? "");
  const [whatsapp, setWhatsapp] = useState(initialVendor?.whatsapp_number ?? "");
  const [vendorLoading, setVendorLoading] = useState(false);
  const [vendorError, setVendorError] = useState<string | null>(null);
  const [vendorSuccess, setVendorSuccess] = useState(false);

  // products
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodImage, setProdImage] = useState("");
  const [prodLoading, setProdLoading] = useState(false);
  const [prodError, setProdError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ─── sign out ───────────────────────────────────
  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  // ─── shop save ──────────────────────────────────
  async function handleSaveShop(e: React.FormEvent) {
    e.preventDefault();
    setVendorError(null); setVendorSuccess(false); setVendorLoading(true);
    const payload = { shop_name: shopName, slug, whatsapp_number: whatsapp };
    if (vendor) {
      const { data, error } = await supabase.from("vendors").update(payload).eq("id", vendor.id).select().single();
      if (error) setVendorError(error.message);
      else { setVendor(data); setVendorSuccess(true); setTimeout(() => setVendorSuccess(false), 2500); }
    } else {
      const { data, error } = await supabase.from("vendors").insert({ user_id: user.id, ...payload }).select().single();
      if (error) setVendorError(error.message);
      else { setVendor(data); setVendorSuccess(true); setTimeout(() => setVendorSuccess(false), 2500); }
    }
    setVendorLoading(false);
  }

  // ─── image upload ───────────────────────────────
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { data, error } = await supabase.storage.from("product-images").upload(path, file, { upsert: true });
    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(data.path);
      setProdImage(publicUrl);
    } else {
      setProdError("Image upload failed. Check your Supabase Storage bucket.");
    }
    setUploadingImage(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ─── modal helpers ──────────────────────────────
  function openAdd() {
    setEditingProduct(null); setProdName(""); setProdPrice(""); setProdImage(""); setProdError(null); setShowModal(true);
  }
  function openEdit(p: Product) {
    setEditingProduct(p); setProdName(p.name); setProdPrice(String(p.price));
    setProdImage(p.image_url ?? ""); setProdError(null); setShowModal(true);
  }
  function closeModal() { setShowModal(false); setEditingProduct(null); }

  // ─── save product ────────────────────────────────
  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!vendor) return;
    setProdError(null); setProdLoading(true);
    const price = parseFloat(prodPrice);
    if (isNaN(price) || price < 0) { setProdError("Enter a valid price."); setProdLoading(false); return; }
    const payload = { name: prodName, price, image_url: prodImage || null };
    if (editingProduct) {
      const { data, error } = await supabase.from("products").update(payload).eq("id", editingProduct.id).select().single();
      if (error) setProdError(error.message);
      else { setProducts(prev => prev.map(p => p.id === editingProduct.id ? data : p)); closeModal(); }
    } else {
      const { data, error } = await supabase.from("products").insert({ vendor_id: vendor.id, ...payload, is_sold_out: false }).select().single();
      if (error) setProdError(error.message);
      else { setProducts(prev => [data, ...prev]); closeModal(); }
    }
    setProdLoading(false);
  }

  // ─── delete product ──────────────────────────────
  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) setProducts(prev => prev.filter(p => p.id !== id));
  }

  // ─── sold-out toggle ─────────────────────────────
  async function handleToggleSoldOut(product: Product) {
    const newVal = !product.is_sold_out;
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_sold_out: newVal } : p));
    await supabase.from("products").update({ is_sold_out: newVal }).eq("id", product.id);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-green-600" size={20} />
            <span className="font-bold text-gray-900">Ordify</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 hidden sm:block">{user.email}</span>
            <button id="signout-btn" onClick={handleSignOut} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition">
              <LogOut size={14} /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-8 page-enter">
        {/* ── Shop settings ── */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-0.5">
            {vendor ? "Shop settings" : "Create your shop"}
          </h2>
          <p className="text-xs text-gray-400 mb-5">
            {vendor ? "Update your shop details." : "Fill in your shop details to get started."}
          </p>
          <form onSubmit={handleSaveShop} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Shop name</label>
                <input id="shop-name" required value={shopName} onChange={e => setShopName(e.target.value)}
                  placeholder="Mama Titi's Kitchen"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Slug <span className="text-gray-400 font-normal">(your URL)</span></label>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-green-500 transition">
                  <span className="bg-gray-50 text-gray-400 text-xs px-2 py-2.5 border-r border-gray-200 whitespace-nowrap">ordify.app/</span>
                  <input id="shop-slug" required value={slug}
                    onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                    placeholder="mama-titi"
                    className="flex-1 px-3 py-2.5 text-sm focus:outline-none" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                WhatsApp number <span className="text-gray-400 font-normal">(with country code)</span>
              </label>
              <input id="shop-whatsapp" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)}
                placeholder="2348012345678"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
            </div>
            {vendorError && <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{vendorError}</p>}
            <div className="flex items-center gap-3">
              <button id="save-shop-btn" type="submit" disabled={vendorLoading}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-lg flex items-center gap-2 transition">
                {vendorLoading && <Loader2 size={14} className="animate-spin" />}
                {vendor ? "Save changes" : "Create shop"}
              </button>
              {vendorSuccess && <span className="flex items-center gap-1 text-xs text-green-600"><Check size={13} /> Saved!</span>}
              {vendor && (
                <a id="visit-shop-link" href={`/${vendor.slug}`} target="_blank" rel="noopener noreferrer"
                  className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition">
                  <ExternalLink size={13} /> View shop
                </a>
              )}
            </div>
          </form>
          {vendor && (
            <div className="mt-5 bg-green-50 border border-green-100 rounded-xl px-4 py-3 flex items-center gap-3">
              <span className="text-xs text-green-700 font-medium break-all">🔗 {ORIGIN}/{vendor.slug}</span>
              <button id="copy-link-btn" onClick={() => navigator.clipboard.writeText(`${ORIGIN}/${vendor.slug}`)}
                className="ml-auto text-xs text-green-700 bg-white border border-green-200 hover:bg-green-100 px-3 py-1 rounded-lg transition whitespace-nowrap">
                Copy link
              </button>
            </div>
          )}
        </section>

        {/* ── Products ── */}
        {vendor && (
          <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-0.5">Products</h2>
                <p className="text-xs text-gray-400">{products.length} product{products.length !== 1 ? "s" : ""}</p>
              </div>
              <button id="add-product-btn" onClick={openAdd}
                className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition">
                <Plus size={14} /> Add product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <ShoppingBag size={32} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm">No products yet. Add your first one!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {products.map(p => (
                  <div key={p.id} className={`flex items-center gap-3 py-3 first:pt-0 last:pb-0 ${p.is_sold_out ? "opacity-60" : ""}`}>
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-lg object-cover border border-gray-100 flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <ShoppingBag size={18} className="text-gray-300" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                        {p.is_sold_out && (
                          <span className="text-[10px] font-semibold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full whitespace-nowrap">Sold out</span>
                        )}
                      </div>
                      <p className="text-xs text-green-600 font-semibold">{formatPrice(p.price)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {/* Sold-out toggle */}
                      <button
                        id={`soldout-${p.id}`}
                        onClick={() => handleToggleSoldOut(p)}
                        title={p.is_sold_out ? "Mark as available" : "Mark as sold out"}
                        className={`p-1.5 rounded-lg transition ${p.is_sold_out ? "text-red-500 hover:bg-red-50" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"}`}
                      >
                        {p.is_sold_out ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      </button>
                      <button id={`edit-product-${p.id}`} onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition">
                        <Pencil size={14} />
                      </button>
                      <button id={`delete-product-${p.id}`} onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ── Product Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 text-sm">{editingProduct ? "Edit product" : "Add product"}</h3>
              <button id="close-modal-btn" onClick={closeModal} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Product name</label>
                <input id="product-name" required value={prodName} onChange={e => setProdName(e.target.value)}
                  placeholder="e.g. Jollof Rice"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Price (₦)</label>
                <input id="product-price" required type="number" min="0" step="0.01" value={prodPrice} onChange={e => setProdPrice(e.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
              </div>

              {/* Image upload */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Product image <span className="text-gray-400 font-normal">(optional)</span></label>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingImage}
                  className="w-full border-2 border-dashed border-gray-200 hover:border-green-400 rounded-xl py-4 flex flex-col items-center gap-2 text-gray-400 hover:text-green-600 transition disabled:opacity-60">
                  {uploadingImage ? (
                    <><Loader2 size={20} className="animate-spin" /><span className="text-xs">Uploading…</span></>
                  ) : prodImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={prodImage} alt="preview" className="w-full h-32 object-cover rounded-lg" />
                  ) : (
                    <><Upload size={20} /><span className="text-xs">Click to upload image</span></>
                  )}
                </button>
                {prodImage && !uploadingImage && (
                  <button type="button" onClick={() => setProdImage("")} className="mt-1.5 text-xs text-red-500 hover:underline">Remove image</button>
                )}
              </div>

              {prodError && <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{prodError}</p>}
              <button id="save-product-btn" type="submit" disabled={prodLoading || uploadingImage}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition">
                {prodLoading && <Loader2 size={15} className="animate-spin" />}
                {editingProduct ? "Save changes" : "Add product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
