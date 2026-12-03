
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";

export default function RegisterBusiness() {
  const router = useRouter();

  const [sellerType, setSellerType] = useState<"shop" | "street_vendor">("shop");

  const [form, setForm] = useState({
    name: "",
    category: "Cafe",
    area: "",
    tagline: "",
    description: "",
    phone: "",
    current_location: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please log in before registering your business.");
        router.push("/login");
        return;
      }

      const businessData = {
        name: form.name,
        category: form.category,
        area: form.area,
        tagline: form.tagline,
        description: form.description,
        phone: form.phone,
        owner_id: user.id,
        seller_type: sellerType,
        current_location:
          sellerType === "street_vendor" ? form.current_location : null,
      };

      const { error: insertError } = await (supabase
        .from("businesses") as any)
        .insert(businessData);

      if (insertError) throw insertError;

      alert("Business registered successfully!");
      router.push("/dashboard");
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#ded6c9] bg-[#fffdf9] px-4 py-3 text-sm text-[#242925] outline-none transition placeholder:text-[#aaa69d] focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#242925]";

  return (
    <main className="min-h-screen bg-[#f4efe5]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#102d25]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/shop" className="text-2xl font-bold text-[#f4efe5]">
            Local<span className="text-[#d69a6c]">Lift.</span>
          </Link>

          <Link
            href="/shop"
            className="text-sm font-medium text-[#c0cec3] transition hover:text-white"
          >
            ← Back to marketplace
          </Link>
        </div>
      </header>

      {/* Intro */}
      <section className="relative overflow-hidden bg-[#173d32] px-5 py-14 text-[#f4efe5] sm:py-20">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#d69a6c]">
            Grow with your community
          </span>

          <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Bring your business
            <br />
            <span className="text-[#d69a6c]">into the spotlight.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#c0cec3] sm:text-base">
            Whether you run a neighbourhood shop or a moving cart, help
            customers discover what makes your business special.
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="px-5 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
              Seller registration
            </span>
            <h2 className="mt-2 text-2xl font-semibold text-[#173d32] sm:text-3xl">
              Tell us about your business
            </h2>
            <p className="mt-2 text-sm text-[#777c75]">
              Fill in the details below to create your LocalLift business
              profile.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-5 shadow-xl shadow-[#362b1d]/5 sm:p-9"
          >
            {/* Seller type */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-[#242925]">
                01. What type of seller are you?
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSellerType("shop")}
                  aria-pressed={sellerType === "shop"}
                  className={`rounded-2xl border p-5 text-left transition ${
                    sellerType === "shop"
                      ? "border-[#173d32] bg-[#edf2ec] shadow-md shadow-[#173d32]/5"
                      : "border-[#e8e0d4] bg-white hover:border-[#b87548]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">🏪</span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                        sellerType === "shop"
                          ? "border-[#173d32] bg-[#173d32] text-white"
                          : "border-[#d5cec2]"
                      }`}
                    >
                      {sellerType === "shop" ? "✓" : ""}
                    </span>
                  </div>

                  <span className="mt-4 block font-semibold text-[#173d32]">
                    Permanent Shop
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[#777c75]">
                    Cafes, boutiques, stores
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSellerType("street_vendor")}
                  aria-pressed={sellerType === "street_vendor"}
                  className={`rounded-2xl border p-5 text-left transition ${
                    sellerType === "street_vendor"
                      ? "border-[#173d32] bg-[#edf2ec] shadow-md shadow-[#173d32]/5"
                      : "border-[#e8e0d4] bg-white hover:border-[#b87548]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">🛒</span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                        sellerType === "street_vendor"
                          ? "border-[#173d32] bg-[#173d32] text-white"
                          : "border-[#d5cec2]"
                      }`}
                    >
                      {sellerType === "street_vendor" ? "✓" : ""}
                    </span>
                  </div>

                  <span className="mt-4 block font-semibold text-[#173d32]">
                    Street Vendor
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[#777c75]">
                    Food carts, fruit stalls, flower sellers
                  </span>
                </button>
              </div>
            </div>

            <div className="h-px bg-[#e8e0d4]" />

            {/* Basic details */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
                02. Basic details
              </span>

              <div className="mt-5 space-y-5">
                <div>
                  <label className={labelClass}>
                    Business / Vendor name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Ravi's Fruit Cart"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Cafe</option>
                    <option>Restaurant</option>
                    <option>Street Food</option>
                    <option>Fruits & Vegetables</option>
                    <option>Flowers</option>
                    <option>Fashion</option>
                    <option>Bakery</option>
                    <option>Grocery</option>
                    <option>Lifestyle</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Area *</label>
                  <input
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Vijayanagar"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Street vendor location */}
            {sellerType === "street_vendor" && (
              <>
                <div className="h-px bg-[#e8e0d4]" />

                <div className="rounded-2xl border border-[#e7d3c2] bg-[#fbf3e9] p-5">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
                    Vendor location
                  </span>

                  <h3 className="mt-2 font-semibold text-[#173d32]">
                    📍 Where can customers find you?
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-[#777c75]">
                    Add your current selling location so customers know where
                    to find your cart or stall.
                  </p>

                  <input
                    name="current_location"
                    value={form.current_location}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Near Vijayanagar Metro Station"
                    className={`${inputClass} mt-4`}
                  />
                </div>
              </>
            )}

            <div className="h-px bg-[#e8e0d4]" />

            {/* Profile details */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
                03. Your business profile
              </span>

              <div className="mt-5 space-y-5">
                <div>
                  <label className={labelClass}>Tagline</label>
                  <input
                    name="tagline"
                    value={form.tagline}
                    onChange={handleChange}
                    placeholder="A short line about your business"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell customers about your business..."
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Contact number</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Business contact number"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="border-t border-[#e8e0d4] pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173d32] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-[#173d32]/10 transition hover:-translate-y-0.5 hover:bg-[#102d25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Registering your business..." : "Register My Business"}
                {!loading && <span>→</span>}
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-[#99958c]">
                By registering, your business can become discoverable on
                LocalLift.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e8e0d4] px-5 py-7 text-center">
        <p className="text-xs text-[#777c75]">
          © LocalLift. Made for local communities.
        </p>
      </footer>
    </main>
  );
}
