
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";

type Business = {
  id: number;
  name: string;
  category: string;
  area: string;
  seller_type: string;
  phone: string | null;
  current_location: string | null;
  is_available: boolean;
  latitude: number | null;
  longitude: number | null;
};

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string | null;
};

type Promotion = {
  id: number;
  title: string;
  description: string;
  discount: number;
  start_date: string;
  end_date: string;
  active: boolean;
};

type Review = {
  id: number;
  business_id: number;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

function getWhatsAppUrl(phone: string | null, message: string) {
  if (!phone) return "";

  let number = phone.replace(/\D/g, "");

  if (number.length === 10) {
    number = "91" + number;
  }

  if (number.length < 10) return "";

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default function ShopPage() {
  const params = useParams<{ id: string }>();
  const businessId = params.id;

  const [supabase] = useState(() => createClient());

  const [business, setBusiness] = useState<Business | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shopUrl, setShopUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState("");

  // Review form state
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Enquiry form state
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryContact, setEnquiryContact] = useState("");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquiryProductId, setEnquiryProductId] = useState("");
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState("");
  const [enquiryError, setEnquiryError] = useState("");

  useEffect(() => {
    setShopUrl(window.location.href);

    const loadShop = async () => {
      try {
        if (!businessId || !/^\d+$/.test(businessId)) {
          setError("Invalid shop link. Please check the shop URL.");
          return;
        }

        const id = Number(businessId);

        const { data: businessData, error: businessError } =
          await supabase
            .from("businesses")
            .select(
              "id, name, category, area, seller_type, phone, current_location, is_available, latitude, longitude"
            )
            .eq("id", id)
            .maybeSingle();

        if (businessError) throw businessError;

        if (!businessData) {
          setError("This shop could not be found.");
          return;
        }

        setBusiness(businessData as Business);

        const [productResult, promotionResult, reviewResult] =
          await Promise.all([
            supabase
              .from("products")
              .select("id, name, category, price, image")
              .eq("business_id", id)
              .order("created_at", { ascending: false }),

            supabase
              .from("promotions")
              .select(
                "id, title, description, discount, start_date, end_date, active"
              )
              .eq("business_id", id)
              .eq("active", true)
              .order("created_at", { ascending: false }),

            supabase
              .from("reviews")
              .select(
                "id, business_id, customer_name, rating, comment, created_at"
              )
              .eq("business_id", id)
              .order("created_at", { ascending: false }),
          ]);

        if (productResult.error) throw productResult.error;
        if (promotionResult.error) throw promotionResult.error;
        if (reviewResult.error) throw reviewResult.error;

        setProducts((productResult.data || []) as Product[]);
        setReviews((reviewResult.data || []) as Review[]);

        const today = new Date().toISOString().slice(0, 10);

        setPromotions(
          ((promotionResult.data || []) as Promotion[]).filter(
            (promotion) =>
              promotion.start_date <= today &&
              promotion.end_date >= today
          )
        );
      } catch (err) {
        console.error("Storefront loading error:", err);
        setError(
          err instanceof Error ? err.message : "Could not load this shop."
        );
      } finally {
        setLoading(false);
      }
    };

    loadShop();
  }, [supabase, businessId]);

  const copyShopLink = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy the link. Please copy it from your browser.");
    }
  };

  const submitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setReviewError("");
    setReviewMessage("");

    if (reviewName.trim().length < 2) {
      setReviewError("Please enter a name with at least 2 characters.");
      return;
    }

    if (reviewName.trim().length > 50) {
      setReviewError("Name must be 50 characters or fewer.");
      return;
    }

    if (reviewComment.length > 500) {
      setReviewError("Review must be 500 characters or fewer.");
      return;
    }

    if (!business) return;

    setSubmittingReview(true);

    try {
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          business_id: business.id,
          customer_name: reviewName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim() || null,
        })
        .select(
          "id, business_id, customer_name, rating, comment, created_at"
        )
        .single();

      if (error) throw error;

      setReviews((previous) => [data as Review, ...previous]);

      setReviewName("");
      setReviewComment("");
      setReviewRating(5);
      setReviewMessage("Thank you! Your review has been submitted.");
    } catch (err) {
      console.error("Review submission error:", err);
      setReviewError(
        err instanceof Error
          ? err.message
          : "Could not submit your review. Please try again."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const submitEnquiry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setEnquiryError("");
    setEnquirySuccess("");

    if (enquiryName.trim().length < 2) {
      setEnquiryError("Please enter your name.");
      return;
    }

    if (enquiryName.trim().length > 50) {
      setEnquiryError("Name must be 50 characters or fewer.");
      return;
    }

    if (enquiryContact.trim().length < 7) {
      setEnquiryError("Please enter a valid contact number.");
      return;
    }

    if (enquiryMessage.trim().length < 5) {
      setEnquiryError("Please enter a message.");
      return;
    }

    if (!business) return;

    setSubmittingEnquiry(true);

    try {
      const { error } = await supabase.from("enquiries").insert({
        business_id: business.id,
        product_id: enquiryProductId
          ? Number(enquiryProductId)
          : null,
        customer_name: enquiryName.trim(),
        contact: enquiryContact.trim(),
        message: enquiryMessage.trim(),
        status: "New",
      });

      if (error) throw error;

      setEnquiryName("");
      setEnquiryContact("");
      setEnquiryMessage("");
      setEnquiryProductId("");

      setEnquirySuccess(
        "Your enquiry has been sent! The business owner can now view it."
      );
    } catch (err) {
      console.error("Enquiry submission error:", err);
      setEnquiryError(
        err instanceof Error
          ? err.message
          : "Could not send your enquiry. Please try again."
      );
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0;

  const directionsUrl =
    business?.latitude !== null &&
    business?.latitude !== undefined &&
    business?.longitude !== null &&
    business?.longitude !== undefined
      ? `https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`
      : business?.current_location
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.current_location)}`
        : "";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4efe5]">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#d9e3d9] border-t-[#173d32]" />
          <p className="text-sm font-medium text-[#777c75]">
            Preparing your local discovery...
          </p>
        </div>
      </main>
    );
  }

  if (error || !business) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4efe5] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-10 text-center shadow-xl shadow-black/5">
          <div className="text-5xl">🏪</div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
            LocalLift marketplace
          </p>
          <h1 className="mt-3 text-2xl font-bold text-[#173d32]">
            Shop unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#777c75]">
            {error || "This shop could not be found."}
          </p>
          <a
            href="/shop"
            className="mt-7 inline-flex rounded-xl bg-[#173d32] px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#102d25]"
          >
            Back to LocalLift
          </a>
        </div>
      </main>
    );
  }

  const shopWhatsAppUrl = getWhatsAppUrl(
    business.phone,
    `Hi ${business.name}! I found your shop on LocalLift and would like to know more.`
  );

  return (
    <main className="min-h-screen bg-[#f4efe5] text-[#242925]">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-40 border-b border-white/10 bg-[#102d25] text-[#f4efe5] shadow-lg shadow-black/5">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="/shop" className="text-2xl font-bold tracking-tight">
            Local<span className="text-[#d69a6c]">Lift.</span>
          </a>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs uppercase tracking-[0.2em] text-[#c0cec3] sm:block">
              Local business store
            </span>
            <a
              href="/shop"
              className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold !text-white transition hover:border-[#d69a6c] hover:!text-[#d69a6c]"
            >
              Explore
            </a>
          </div>
        </div>
      </nav>

      {/* SHOP HERO */}
      <section className="px-5 pb-10 pt-8 sm:pt-12">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#173d32] px-7 py-10 text-[#f4efe5] shadow-xl shadow-[#173d32]/10 sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-12 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-[#b87548]/10 blur-3xl" />

          <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d69a6c]">
                Discover local · Support local
              </p>

              <h1 className="mt-5 max-w-3xl break-words text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl">
                {business.name}
              </h1>

              <p className="mt-4 text-base text-[#d5e0d7] sm:text-lg">
                {business.category}
                <span className="mx-2 text-[#b87548]">/</span>
                {business.area}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <span
                  className={`rounded-full border px-4 py-2 text-xs font-semibold ${
                    business.is_available
                      ? "border-[#8bb99a]/40 bg-[#8bb99a]/15 text-[#d7efdc]"
                      : "border-white/20 bg-white/10 text-[#e2ddd3]"
                  }`}
                >
                  {business.is_available
                    ? "● Currently available"
                    : "● Currently unavailable"}
                </span>

                <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-[#f4efe5]">
                  {products.length} products
                </span>

                <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-[#f4efe5]">
                  ★ {reviews.length > 0 ? averageRating.toFixed(1) : "New"} · {reviews.length} reviews
                </span>
              </div>

              {business.current_location && (
                <p className="mt-6 text-sm text-[#c0cec3]">
                  <span className="mr-2 text-[#d69a6c]">📍</span>
                  {business.current_location}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {directionsUrl && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-[#f4efe5] px-6 py-3.5 text-sm font-bold !text-[#173d32] transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    Get Directions →
                  </a>
                )}

                {shopWhatsAppUrl && (
                  <a
                    href={shopWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-[#d69a6c]/60 bg-[#b87548] px-6 py-3.5 text-sm font-bold !text-white transition hover:-translate-y-0.5 hover:bg-[#a9653d]"
                  >
                    WhatsApp This Shop ↗
                  </a>
                )}
              </div>

              {!shopWhatsAppUrl && (
                <p className="mt-4 text-xs text-[#c0cec3]">
                  WhatsApp contact is not available for this shop yet.
                </p>
              )}
            </div>

            <div className="hidden w-52 rounded-3xl border border-white/15 bg-white/5 p-7 text-center backdrop-blur-sm md:block">
              <div className="text-6xl">🏪</div>
              <div className="mx-auto mt-5 h-px w-10 bg-[#b87548]" />
              <p className="mt-4 text-xs font-medium uppercase tracking-[0.15em] text-[#c0cec3]">
                Your neighbourhood store
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOTIONS */}
      {promotions.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-12">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
              Limited-time offers
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#173d32] sm:text-3xl">
              Something special for you.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {promotions.map((promotion) => (
              <article
                key={promotion.id}
                className="relative overflow-hidden rounded-2xl border border-[#e7d3c2] bg-[#fbf3e9] p-6 sm:p-8"
              >
                <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#b87548]/10" />

                <div className="relative">
                  <span className="inline-flex rounded-full bg-[#b87548] px-4 py-2 text-xs font-bold tracking-wide !text-white">
                    {promotion.discount}% OFF
                  </span>

                  <h3 className="mt-5 text-xl font-bold text-[#173d32]">
                    {promotion.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#777c75]">
                    {promotion.description}
                  </p>

                  <p className="mt-5 text-xs font-medium text-[#a16b4a]">
                    Valid until {promotion.end_date}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* PRODUCTS */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
              Made available locally
            </p>

            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173d32]">
              Explore the collection.
            </h2>

            <p className="mt-2 text-sm text-[#777c75]">
              Browse what {business.name} has to offer.
            </p>
          </div>

          <div className="w-full sm:max-w-xs">
            <label
              htmlFor="product-search"
              className="mb-2 block text-xs font-semibold text-[#777c75]"
            >
              FIND SOMETHING
            </label>
            <input
              id="product-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-[#ded6c9] bg-[#fffdf9] px-4 py-3 text-sm outline-none transition placeholder:text-[#aaa69d] focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
            />
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const productWhatsAppUrl = getWhatsAppUrl(
                business.phone,
                `Hi ${business.name}! I'm interested in ${product.name} listed on LocalLift. Is it available?`
              );

              return (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] transition duration-300 hover:-translate-y-1 hover:border-[#d5b69e] hover:shadow-xl hover:shadow-[#362b1d]/5"
                >
                  <div className="relative overflow-hidden bg-[#e9eee7]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-60 items-center justify-center text-6xl">
                        🛍️
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-[#fffdf9]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#173d32] backdrop-blur-sm">
                      {product.category}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-[#173d32]">
                        {product.name}
                      </h3>

                      <span className="whitespace-nowrap text-lg font-bold text-[#b87548]">
                        ₹{Number(product.price).toFixed(2)}
                      </span>
                    </div>

                    {productWhatsAppUrl && (
                      <a
                        href={productWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 flex items-center justify-center rounded-xl bg-[#173d32] px-4 py-3 text-sm font-semibold !text-white transition hover:bg-[#102d25]"
                      >
                        Order via WhatsApp ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] px-6 py-16 text-center">
            <div className="text-5xl">🛍️</div>
            <h3 className="mt-5 text-xl font-semibold text-[#173d32]">
              No products found
            </h3>
            <p className="mt-2 text-sm text-[#777c75]">
              {search
                ? "Try searching for another product."
                : "This shop has not listed any products yet."}
            </p>
          </div>
        )}
      </section>

      {/* CUSTOMER ENQUIRY */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid items-start gap-10 overflow-hidden rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-6 shadow-sm sm:p-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
              Get in touch
            </p>

            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#173d32]">
              Have a question?
              <br />
              <span className="text-[#b87548]">Let's connect.</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#777c75]">
              Interested in something from {business.name}? Send the business
              an enquiry about products, availability, pricing or anything else.
            </p>

            <div className="mt-7 rounded-2xl bg-[#edf2ec] p-5">
              <p className="font-semibold text-[#173d32]">
                Your enquiry goes directly to the business owner.
              </p>
              <p className="mt-2 text-xs leading-5 text-[#777c75]">
                The owner can view and manage your message from their LocalLift
                dashboard.
              </p>
            </div>

            {shopWhatsAppUrl && (
              <a
                href={shopWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex rounded-xl border border-[#173d32] px-5 py-3 text-sm font-semibold !text-[#173d32] transition hover:bg-[#edf2ec]"
              >
                Prefer WhatsApp? Message the shop ↗
              </a>
            )}
          </div>

          <form
            onSubmit={submitEnquiry}
            className="space-y-5 rounded-2xl border border-[#e8e0d4] bg-[#fdfbf6] p-5 sm:p-7"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#242925]">
                Your name *
              </label>
              <input
                value={enquiryName}
                onChange={(e) => setEnquiryName(e.target.value)}
                required
                maxLength={50}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#242925]">
                Contact number *
              </label>
              <input
                type="tel"
                value={enquiryContact}
                onChange={(e) => setEnquiryContact(e.target.value)}
                required
                maxLength={20}
                placeholder="Your phone number"
                className="w-full rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#242925]">
                Product you're interested in (optional)
              </label>
              <select
                value={enquiryProductId}
                onChange={(e) => setEnquiryProductId(e.target.value)}
                className="w-full rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm text-[#242925] outline-none focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              >
                <option value="">General enquiry — no specific product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#242925]">
                Your message *
              </label>
              <textarea
                value={enquiryMessage}
                onChange={(e) => setEnquiryMessage(e.target.value)}
                required
                maxLength={1000}
                rows={4}
                placeholder="What would you like to know?"
                className="w-full resize-y rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              />
              <p className="mt-1 text-right text-xs text-[#99958c]">
                {enquiryMessage.length}/1000
              </p>
            </div>

            {enquiryError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {enquiryError}
              </p>
            )}

            {enquirySuccess && (
              <p
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
              >
                {enquirySuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingEnquiry}
              className="w-full rounded-xl bg-[#173d32] px-5 py-4 text-sm font-semibold !text-white transition hover:bg-[#102d25] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingEnquiry ? "Sending enquiry..." : "Send Enquiry →"}
            </button>

            <p className="text-xs leading-5 text-[#99958c]">
              Your contact details will be shared with this business so they
              can respond to your enquiry.
            </p>
          </form>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="border-y border-[#e8e0d4] bg-[#eee9df] px-5 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87548]">
              Community feedback
            </p>

            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173d32]">
              Words from the community.
            </h2>

            <p className="mt-2 text-sm text-[#777c75]">
              Help others discover great local businesses.
            </p>
          </div>

          <div className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr]">
            {/* REVIEW FORM */}
            <div className="rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-6 shadow-sm sm:p-8">
              <div className="text-center">
                <p className="text-5xl font-bold tracking-tight text-[#173d32]">
                  {reviews.length > 0 ? averageRating.toFixed(1) : "—"}
                </p>

                <div className="mt-3 text-2xl tracking-widest text-[#c28b3e]">
                  {"★".repeat(Math.round(averageRating))}
                  {"☆".repeat(5 - Math.round(averageRating))}
                </div>

                <p className="mt-2 text-xs text-[#777c75]">
                  Based on {reviews.length} customer reviews
                </p>
              </div>

              <div className="my-7 h-px bg-[#e8e0d4]" />

              <h3 className="text-xl font-semibold text-[#173d32]">
                Leave a review
              </h3>
              <p className="mt-2 text-sm text-[#777c75]">
                Share your experience with this shop.
              </p>

              <form onSubmit={submitReview} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#242925]">
                    Your name
                  </label>

                  <input
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    maxLength={50}
                    required
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#242925]">
                    Your rating
                  </label>

                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className={`text-3xl transition hover:scale-110 ${
                          star <= reviewRating
                            ? "text-[#c28b3e]"
                            : "text-[#d9d3c9]"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <p className="mt-1 text-xs text-[#99958c]">
                    {reviewRating} out of 5 stars
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#242925]">
                    Your feedback
                  </label>

                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    maxLength={500}
                    rows={4}
                    placeholder="Tell others about your experience..."
                    className="w-full resize-none rounded-xl border border-[#ded6c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
                  />

                  <p className="mt-1 text-right text-xs text-[#99958c]">
                    {reviewComment.length}/500
                  </p>
                </div>

                {reviewError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {reviewError}
                  </p>
                )}

                {reviewMessage && (
                  <p
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
                  >
                    {reviewMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full rounded-xl bg-[#173d32] px-5 py-3.5 text-sm font-semibold !text-white transition hover:bg-[#102d25] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>

                <p className="text-xs leading-5 text-[#99958c]">
                  Reviews are public. Please keep your feedback respectful.
                </p>
              </form>
            </div>

            {/* REVIEW LIST */}
            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-[#173d32]">
                          {review.customer_name}
                        </h3>

                        <p className="mt-1 text-xs text-[#99958c]">
                          {new Date(review.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              timeZone: "UTC",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#fbf3e9] px-3 py-2 text-sm font-bold text-[#b87548]">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </span>
                    </div>

                    {review.comment && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#777c75]">
                        {review.comment}
                      </p>
                    )}
                  </article>
                ))
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-10 text-center">
                  <div className="text-5xl">⭐</div>

                  <h3 className="mt-5 text-xl font-semibold text-[#173d32]">
                    Be the first to review!
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#777c75]">
                    This shop doesn't have any reviews yet. Share your
                    experience and help the community.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SHARE SHOP AND QR */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-[#173d32] p-7 text-[#f4efe5] sm:p-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d69a6c]">
              Pass it around
            </p>

            <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-tight">
              Good local finds deserve to be shared.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#c0cec3]">
              Share this shop link with friends and family, or scan its QR code
              to open the store.
            </p>

            <button
              type="button"
              onClick={copyShopLink}
              className="mt-7 rounded-xl bg-[#b87548] px-6 py-3.5 text-sm font-bold !text-white transition hover:-translate-y-0.5 hover:bg-[#a9653d]"
            >
              {copied ? "✓ Link copied!" : "Copy shop link"}
            </button>
          </div>

          {shopUrl && (
            <div className="mx-auto rounded-2xl bg-[#fffdf9] p-5 text-center">
              <QRCodeSVG value={shopUrl} size={160} />
              <p className="mt-3 text-[10px] font-bold tracking-[0.18em] text-[#173d32]">
                SCAN TO VISIT SHOP
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#102d25] px-5 py-10 text-center text-[#c0cec3]">
        <p className="text-2xl font-bold text-[#f4efe5]">
          Local<span className="text-[#d69a6c]">Lift.</span>
        </p>

        <p className="mt-3 text-sm">
          Discover local. Support local. Grow together.
        </p>

        <div className="mx-auto my-6 h-px max-w-24 bg-[#b87548]" />

        <p className="text-xs text-[#91a599]">
          Powered by LocalLift
        </p>
      </footer>
    </main>
  );
}
