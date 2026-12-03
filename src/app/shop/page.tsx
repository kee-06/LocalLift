
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";

type Business = {
  id: number;
  name: string;
  category: string;
  area: string;
  tagline?: string | null;
  description?: string | null;
  seller_type?: "shop" | "street_vendor";
  is_available?: boolean;
};

type Product = {
  id: number;
  business_id: number;
  name: string;
  category: string;
  price: number;
  image?: string | null;
};

const categories = [
  "All",
  "Cafe",
  "Restaurant",
  "Street Food",
  "Fruits & Vegetables",
  "Flowers",
  "Fashion",
  "Bakery",
  "Grocery",
  "Lifestyle",
  "Other",
];

export default function ExplorePage() {
  const supabase = createClient();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExploreData() {
      setLoading(true);
      setError("");

      const { data: businessData, error: businessError } = await supabase
        .from("businesses")
        .select("*")
        .order("created_at", { ascending: false });

      if (businessError) {
        console.error("Explore businesses error:", businessError);
        setError(
          "We couldn't load local businesses. Please refresh and try again."
        );
        setLoading(false);
        return;
      }

      const businessList = (businessData || []) as Business[];
      setBusinesses(businessList);

      if (businessList.length > 0) {
        const { data: productData, error: productError } = await supabase
          .from("products")
          .select("id, business_id, name, category, price, image");

        if (productError) {
          console.error("Explore products error:", productError);
        } else {
          setProducts((productData || []) as Product[]);
        }
      }

      setLoading(false);
    }

    loadExploreData();
  }, []);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((business) => {
      const matchesCategory =
        category === "All" ||
        business.category?.toLowerCase() === category.toLowerCase();

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        business.name?.toLowerCase().includes(searchText) ||
        business.category?.toLowerCase().includes(searchText) ||
        business.area?.toLowerCase().includes(searchText) ||
        business.tagline?.toLowerCase().includes(searchText) ||
        products.some(
          (product) =>
            product.business_id === business.id &&
            product.name?.toLowerCase().includes(searchText)
        );

      return matchesCategory && matchesSearch;
    });
  }, [businesses, products, category, search]);

  return (
    <main className="min-h-screen bg-[#f4efe5] text-[#242925]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#173d32] px-5 py-16 text-[#f4efe5] sm:py-24">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-12 h-56 w-56 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#d69a6c]">
            YOUR NEIGHBOURHOOD, REIMAGINED
          </p>

          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Good things are
            <br />
            <span className="font-serif italic text-[#d69a6c]">
              closer than you think.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-[#d7dfd8]">
            Discover independent shops, local favourites and hidden gems
            around your neighbourhood.
          </p>

          {/* SEARCH */}
          <div className="mt-9 flex max-w-2xl items-center gap-3 rounded-2xl bg-[#fffdf9] p-2 shadow-2xl shadow-black/10">
            <span className="pl-3 text-xl text-[#777c75]">⌕</span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shops, products or areas..."
              className="min-w-0 flex-1 border-0 bg-transparent px-2 py-3 text-sm text-[#242925] outline-none placeholder:text-[#999b94] focus:ring-0"
            />

            <button
              type="button"
              onClick={() => setSearch("")}
              className="rounded-xl bg-[#b87548] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#a9653c]"
            >
              Clear
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-[#d7dfd8]">
            <span>
              <strong className="text-xl text-white">
                {businesses.length}
              </strong>
              <span className="ml-2">local businesses</span>
            </span>

            <span>
              <strong className="text-xl text-white">
                {products.length}
              </strong>
              <span className="ml-2">products listed</span>
            </span>
          </div>
        </div>
      </section>

      {/* EXPLORE */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#b87548]">
              THE LOCAL EDIT
            </p>

            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173d32]">
              Explore your neighbourhood
            </h2>

            <p className="mt-2 text-sm text-[#777c75]">
              Find something wonderful, just around the corner.
            </p>
          </div>

          <Link
            href="/reg-business"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#173d32]/20 px-5 py-3 text-sm font-semibold text-[#173d32] transition hover:bg-[#173d32] hover:!text-white"
          >
            List your business <span>↗</span>
          </Link>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="mb-9 flex gap-2 overflow-x-auto pb-3">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                category === item
                  ? "bg-[#173d32] !text-white shadow-md"
                  : "border border-[#e8e0d4] bg-[#fffdf9] text-[#555d55] hover:border-[#173d32] hover:text-[#173d32]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl bg-white/70"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-[#173d32] px-5 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#102d25]"
            >
              Try again
            </button>
          </div>
        ) : filteredBusinesses.length === 0 ? (
          <div className="rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] px-6 py-16 text-center">
            <div className="text-4xl">⌕</div>

            <h3 className="mt-4 text-xl font-semibold text-[#173d32]">
              No local businesses found
            </h3>

            <p className="mt-2 text-sm text-[#777c75]">
              Try another search or category. New local businesses may be
              joining soon.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-5 rounded-xl bg-[#173d32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102d25]"
            >
              Show all businesses
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#777c75]">
                Showing{" "}
                <strong className="text-[#173d32]">
                  {filteredBusinesses.length}
                </strong>{" "}
                businesses
              </p>

              <span className="text-xs uppercase tracking-widest text-[#999b94]">
                Made local, loved local
              </span>
            </div>

            {/* BUSINESS CARDS */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBusinesses.map((business) => {
                const businessProducts = products.filter(
                  (product) => product.business_id === business.id
                );

                const available =
                  business.seller_type === "street_vendor"
                    ? business.is_available !== false
                    : true;

                return (
                  <Link
                    key={business.id}
                    href={`/shop/${business.id}`}
                    className="group overflow-hidden rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[#d9e3d9]">
                      <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-[#173d32]/10" />

                      <div className="absolute -right-2 -top-4 h-28 w-28 rounded-full border border-[#173d32]/10" />

                      <span className="relative text-6xl font-serif text-[#173d32]/70">
                        {business.name?.charAt(0)?.toUpperCase() || "L"}
                      </span>

                      <span className="absolute left-4 top-4 rounded-full bg-[#fffdf9]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#173d32]">
                        {business.category}
                      </span>

                      {business.seller_type === "street_vendor" && (
                        <span
                          className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                            available
                              ? "bg-[#173d32] !text-white"
                              : "bg-[#777c75] !text-white"
                          }`}
                        >
                          {available ? "● Available" : "Currently away"}
                        </span>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-semibold text-[#173d32] transition group-hover:text-[#b87548]">
                            {business.name}
                          </h3>

                          <p className="mt-1 text-sm text-[#777c75]">
                            {business.area}
                          </p>
                        </div>

                        <span className="text-xl text-[#b87548] transition group-hover:translate-x-1">
                          ↗
                        </span>
                      </div>

                      <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-6 text-[#626a62]">
                        {business.tagline ||
                          business.description ||
                          "Discover something special from this local business."}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#e8e0d4] pt-4">
                        <span className="text-xs text-[#777c75]">
                          {businessProducts.length} products listed
                        </span>

                        <span className="text-sm font-semibold text-[#173d32]">
                          Visit shop →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* FOOTER */}
      <footer className="bg-[#102d25] px-5 py-10 text-center text-[#d7dfd8]">
        <p className="text-xl font-bold text-[#f4efe5]">
          Local<span className="text-[#d69a6c]">Lift.</span>
        </p>

        <p className="mt-2 text-xs tracking-wide text-[#a6b8ac]">
          Discover local. Support local. Grow together.
        </p>
      </footer>
    </main>
  );
}
