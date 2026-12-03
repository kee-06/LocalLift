
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

type Business = {
  id: number;
  name: string;
  category: string;
  area: string;
  seller_type: "shop" | "street_vendor";
  current_location: string | null;
  is_available: boolean;
  last_location_update: string | null;
  latitude: number | null;
  longitude: number | null;
};

type Product = {
  id: number;
  business_id: number;
  name: string;
  category: string;
  price: number;
  image: string | null;
  created_at?: string;
};

type Promotion = {
  id: number;
  business_id: number;
  title: string;
  description: string;
  discount: number;
  start_date: string;
  end_date: string;
  active: boolean;
  created_at?: string;
};

type Enquiry = {
  id: number;
  business_id: number;
  product_id: number | null;
  customer_name: string;
  contact: string;
  message: string;
  status: string;
  created_at: string;
};

type Review = {
  id: number;
  business_id: number;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

const productCategories = [
  "Food", "Snacks", "Beverages", "Bakery", "Desserts",
  "Fruits & Vegetables", "Dairy", "Groceries", "Clothing",
  "Footwear", "Accessories", "Beauty & Personal Care",
  "Electronics", "Home & Kitchen", "Stationery",
  "Handmade & Crafts", "Services", "Other",
];

const inputClass =
  "w-full rounded-xl border border-[#e8e0d4] bg-[#fffdf9] px-4 py-3 text-sm text-[#242925] outline-none transition placeholder:text-[#a5a49c] focus:border-[#b87548] focus:ring-2 focus:ring-[#b87548]/10";

const cardClass =
  "rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] shadow-[0_8px_30px_rgba(36,41,37,0.035)]";

const primaryButton =
  "rounded-xl bg-[#173d32] px-5 py-3 text-sm font-semibold !text-white transition hover:-translate-y-0.5 hover:bg-[#102d25] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "rounded-xl border border-[#ded5c8] bg-[#fffdf9] px-4 py-2.5 text-sm font-semibold !text-[#173d32] transition hover:border-[#b87548] hover:bg-[#f8f3eb]";

const eyebrow =
  "text-[10px] font-bold uppercase tracking-[0.22em] text-[#b87548]";

function SectionHeading({
  eyebrow: label,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-7">
      <p className={eyebrow}>{label}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#173d32] md:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm leading-6 text-[#777c75]">{description}</p>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
  icon,
}: {
  label: string;
  value: string | number;
  note: string;
  icon: string;
}) {
  return (
    <div className={`${cardClass} p-5 md:p-6`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#777c75]">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2eadf] text-lg">
          {icon}
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-[#173d32]">
        {value}
      </p>
      <p className="mt-2 text-xs text-[#92948d]">{note}</p>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [active, setActive] = useState("Overview");
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState<number | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [businessesLoading, setBusinessesLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [promotionsLoading, setPromotionsLoading] = useState(false);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [showPromotionForm, setShowPromotionForm] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [newCategory, setNewCategory] = useState("Food");
  const [image, setImage] = useState("");

  const [promotionTitle, setPromotionTitle] = useState("");
  const [promotionDescription, setPromotionDescription] = useState("");
  const [discount, setDiscount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [locationInput, setLocationInput] = useState("");
  const [locationSaving, setLocationSaving] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);

  useEffect(() => {
    const loadBusinesses = async () => {
      setBusinessesLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        setBusinessesLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("businesses")
        .select(
          "id, name, category, area, seller_type, current_location, is_available, last_location_update, latitude, longitude"
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Business loading error:", error);
        alert("Could not load businesses: " + error.message);
        setBusinessesLoading(false);
        return;
      }

      const loadedBusinesses = (data || []) as Business[];
      setBusinesses(loadedBusinesses);

      if (loadedBusinesses.length > 0) {
        setSelectedBusinessId(loadedBusinesses[0].id);
        setLocationInput(loadedBusinesses[0].current_location || "");
      }

      setBusinessesLoading(false);
    };

    loadBusinesses();
  }, [supabase, router]);

  useEffect(() => {
    const loadProducts = async () => {
      if (selectedBusinessId === null) {
        setProducts([]);
        return;
      }

      setProductsLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("business_id", selectedBusinessId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Product loading error:", error);
        setProducts([]);
      } else {
        setProducts((data || []) as Product[]);
      }
      setProductsLoading(false);
    };

    loadProducts();
  }, [selectedBusinessId, supabase]);

  useEffect(() => {
    const loadPromotions = async () => {
      if (selectedBusinessId === null) {
        setPromotions([]);
        return;
      }

      setPromotionsLoading(true);
      const { data, error } = await supabase
        .from("promotions")
        .select("*")
        .eq("business_id", selectedBusinessId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Promotion loading error:", error);
        setPromotions([]);
      } else {
        setPromotions((data || []) as Promotion[]);
      }
      setPromotionsLoading(false);
    };

    loadPromotions();
  }, [selectedBusinessId, supabase]);

  useEffect(() => {
    const loadEnquiries = async () => {
      if (selectedBusinessId === null) {
        setEnquiries([]);
        return;
      }

      setEnquiriesLoading(true);
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .eq("business_id", selectedBusinessId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Enquiry loading error:", error);
        setEnquiries([]);
        alert("Could not load enquiries: " + error.message);
      } else {
        setEnquiries((data || []) as Enquiry[]);
      }
      setEnquiriesLoading(false);
    };

    loadEnquiries();
  }, [selectedBusinessId, supabase]);

  useEffect(() => {
    const loadReviews = async () => {
      if (selectedBusinessId === null) {
        setReviews([]);
        return;
      }

      setReviewsLoading(true);
      const { data, error } = await supabase
        .from("reviews")
        .select("id, business_id, customer_name, rating, comment, created_at")
        .eq("business_id", selectedBusinessId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Review loading error:", error);
        setReviews([]);
      } else {
        setReviews((data || []) as Review[]);
      }
      setReviewsLoading(false);
    };

    loadReviews();
  }, [selectedBusinessId, supabase]);

  const currentBusiness = businesses.find(
    (business) => business.id === selectedBusinessId
  );

  useEffect(() => {
    setLocationInput(currentBusiness?.current_location || "");
  }, [selectedBusinessId, currentBusiness?.current_location]);

  const updateEnquiryStatus = async (enquiryId: number, newStatus: string) => {
    if (selectedBusinessId === null) return;

    const { error } = await (supabase.from("enquiries") as any)
      .update({ status: newStatus })
      .eq("id", enquiryId)
      .eq("business_id", selectedBusinessId);

    if (error) {
      console.error("Enquiry status update error:", error);
      alert("Could not update enquiry: " + error.message);
      return;
    }

    setEnquiries((previous) =>
      previous.map((item) =>
        item.id === enquiryId ? { ...item, status: newStatus } : item
      )
    );
  };

  const updateLocation = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentBusiness || !locationInput.trim()) {
      alert("Please enter your current location.");
      return;
    }

    setLocationSaving(true);
    const timestamp = new Date().toISOString();

    const { data, error } = await (supabase.from("businesses") as any)
      .update({
        current_location: locationInput.trim(),
        last_location_update: timestamp,
      })
      .eq("id", currentBusiness.id)
      .select()
      .single();

    setLocationSaving(false);

    if (error) {
      console.error("Location update error:", error);
      alert("Could not update location: " + error.message);
      return;
    }

    setBusinesses((previous) =>
      previous.map((business) =>
        business.id === currentBusiness.id
          ? {
              ...business,
              current_location: data.current_location,
              last_location_update: data.last_location_update,
            }
          : business
      )
    );

    alert("Location updated successfully!");
  };

  const saveGpsLocation = () => {
    if (!currentBusiness) {
      alert("Please select a business first.");
      return;
    }

    if (!navigator.geolocation) {
      alert("Your browser does not support location services.");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const timestamp = new Date().toISOString();

        try {
          const { data, error } = await (supabase.from("businesses") as any)
            .update({
              latitude,
              longitude,
              last_location_update: timestamp,
            })
            .eq("id", currentBusiness.id)
            .select("id, latitude, longitude, last_location_update")
            .maybeSingle();

          if (error) {
            console.error("GPS location update failed:", {
              message: error.message,
              details: error.details,
              hint: error.hint,
              code: error.code,
            });

            alert(
              "Could not save GPS location. " +
                (error.message ||
                  error.details ||
                  "Supabase returned an unknown error.")
            );
            return;
          }

          if (!data) {
            alert(
              "Location was detected, but the database did not update the business. Check the businesses table UPDATE policy (RLS)."
            );
            return;
          }

          setBusinesses((previous) =>
            previous.map((business) =>
              business.id === currentBusiness.id
                ? {
                    ...business,
                    latitude: Number(data.latitude),
                    longitude: Number(data.longitude),
                    last_location_update: data.last_location_update,
                  }
                : business
            )
          );

          alert("GPS coordinates saved successfully!");
        } catch (err) {
          console.error("Unexpected GPS save error:", err);
          const message = err instanceof Error ? err.message : String(err);
          alert("Unexpected error while saving GPS location: " + message);
        } finally {
          setGpsLoading(false);
        }
      },
      (error) => {
        setGpsLoading(false);

        const messages: Record<number, string> = {
          1: "Location permission was denied. Allow location access in your browser settings to continue.",
          2: "Your location could not be determined. Please try again.",
          3: "Location request timed out. Please try again.",
        };

        alert(
          messages[error.code] ||
            error.message ||
            "Could not get your location."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  const toggleAvailability = async () => {
    if (!currentBusiness) return;

    const newStatus = !currentBusiness.is_available;
    const { error } = await (supabase.from("businesses") as any)
      .update({ is_available: newStatus })
      .eq("id", currentBusiness.id);

    if (error) {
      console.error("Availability update error:", error);
      alert("Could not update availability: " + error.message);
      return;
    }

    setBusinesses((previous) =>
      previous.map((business) =>
        business.id === currentBusiness.id
          ? { ...business, is_available: newStatus }
          : business
      )
    );
  };

  const addProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || Number(price) <= 0 || selectedBusinessId === null) {
      alert("Please enter valid product details.");
      return;
    }

    setSaving(true);
    const { data, error } = await (supabase.from("products") as any)
      .insert({
        business_id: selectedBusinessId,
        name: name.trim(),
        price: Number(price),
        category: newCategory,
        image: image.trim() || null,
      })
      .select()
      .single();

    setSaving(false);

    if (error) {
      alert("Could not save product: " + error.message);
      return;
    }

    setProducts((previous) => [data as Product, ...previous]);
    setName("");
    setPrice("");
    setImage("");
    setNewCategory("Food");
    setShowForm(false);
    alert("Product saved successfully!");
  };

  const deleteProduct = async (productId: number) => {
    if (selectedBusinessId === null) return;
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    const { error } = await (supabase.from("products") as any)
      .delete()
      .eq("id", productId)
      .eq("business_id", selectedBusinessId);

    if (error) {
      alert("Could not delete product: " + error.message);
      return;
    }

    setProducts((previous) => previous.filter((item) => item.id !== productId));
  };

  const addPromotion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !promotionTitle.trim() ||
      !promotionDescription.trim() ||
      Number(discount) <= 0 ||
      Number(discount) > 100 ||
      !startDate ||
      !endDate ||
      endDate < startDate ||
      selectedBusinessId === null
    ) {
      alert("Please enter valid promotion details.");
      return;
    }

    setSaving(true);
    const { data, error } = await (supabase.from("promotions") as any)
      .insert({
        business_id: selectedBusinessId,
        title: promotionTitle.trim(),
        description: promotionDescription.trim(),
        discount: Number(discount),
        start_date: startDate,
        end_date: endDate,
        active: true,
      })
      .select()
      .single();

    setSaving(false);

    if (error) {
      alert("Could not save promotion: " + error.message);
      return;
    }

    setPromotions((previous) => [data as Promotion, ...previous]);
    setPromotionTitle("");
    setPromotionDescription("");
    setDiscount("");
    setStartDate("");
    setEndDate("");
    setShowPromotionForm(false);
    alert("Promotion created successfully!");
  };

  const togglePromotion = async (promotion: Promotion) => {
    if (selectedBusinessId === null) return;

    const newStatus = !promotion.active;
    const { error } = await (supabase.from("promotions") as any)
      .update({ active: newStatus })
      .eq("id", promotion.id)
      .eq("business_id", selectedBusinessId);

    if (error) {
      alert("Could not update promotion: " + error.message);
      return;
    }

    setPromotions((previous) =>
      previous.map((item) =>
        item.id === promotion.id ? { ...item, active: newStatus } : item
      )
    );
  };

  const deletePromotion = async (promotionId: number) => {
    if (selectedBusinessId === null) return;
    if (!window.confirm("Are you sure you want to delete this promotion?")) return;

    const { error } = await (supabase.from("promotions") as any)
      .delete()
      .eq("id", promotionId)
      .eq("business_id", selectedBusinessId);

    if (error) {
      alert("Could not delete promotion: " + error.message);
      return;
    }

    setPromotions((previous) =>
      previous.filter((item) => item.id !== promotionId)
    );
  };

  const askBusinessAssistant = async (question?: string) => {
    const prompt = (question ?? assistantQuestion).trim();
    if (!prompt || !currentBusiness) return;

    setAssistantQuestion(prompt);
    setAssistantLoading(true);
    setAssistantAnswer("");

    try {
      const response = await fetch("/api/business-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: prompt,
          business: {
            name: currentBusiness.name,
            category: currentBusiness.category,
            area: currentBusiness.area,
            sellerType: currentBusiness.seller_type,
            available: currentBusiness.is_available,
            location: currentBusiness.current_location,
          },
          products: products.map(({ name, category, price }) => ({
            name, category, price,
          })),
          promotions: promotions.map(
            ({ title, description, discount, active, start_date, end_date }) => ({
              title, description, discount, active, start_date, end_date,
            })
          ),
          enquiries: enquiries.map(({ status, created_at, product_id }) => ({
            status, created_at, product_id,
          })),
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Assistant request failed.");
      }

      setAssistantAnswer(
        result.answer || "I couldn't generate a suggestion. Please try again."
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      setAssistantAnswer(`Assistant unavailable: ${message}`);
    } finally {
      setAssistantLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    return matchesSearch && matchesCategory;
  });

  const activePromotions = promotions.filter((item) => item.active).length;
  const averageDiscount = promotions.length
    ? Math.round(
        promotions.reduce((sum, item) => sum + Number(item.discount), 0) /
          promotions.length
      )
    : 0;

  const newEnquiries = enquiries.filter(
    (item) => item.status.toLowerCase() === "new"
  ).length;

  const averageRating = reviews.length
    ? reviews.reduce((sum, item) => sum + Number(item.rating), 0) / reviews.length
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((item) => Number(item.rating) === rating).length,
  }));

  const menu = [
    { label: "Overview", icon: "◫" },
    { label: "Products", icon: "▦" },
    { label: "Promotions", icon: "✳" },
    { label: "Customer Enquiries", icon: "✉" },
    { label: "Customer Reviews", icon: "☆" },
    { label: "Analytics", icon: "▥" },
    { label: "AI Business Assistant", icon: "✧" },
    ...(currentBusiness?.seller_type === "street_vendor"
      ? [{ label: "Vendor Location", icon: "⌖" }]
      : []),
  ];

  if (businessesLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4efe5]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#d9e3d9] border-t-[#173d32]" />
          <p className="text-sm font-medium text-[#777c75]">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4efe5] p-6">
        <div className={`${cardClass} max-w-md p-10 text-center`}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173d32] text-3xl text-white">
            L
          </div>
          <p className={`${eyebrow} mt-6`}>LocalLift workspace</p>
          <h2 className="mt-2 text-2xl font-bold text-[#173d32]">
            Your store starts here.
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#777c75]">
            Register a business before managing products, promotions and customer enquiries.
          </p>
          <a href="/reg-business" className={`${primaryButton} mt-7 inline-block`}>
            Register your business →
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4efe5] text-[#242925]">
      <aside className="sticky top-0 hidden h-screen w-[258px] shrink-0 flex-col bg-[#102d25] px-5 py-7 text-[#f4efe5] lg:flex">
        <a href="/shop" className="mb-10 flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#b87548] text-xl font-bold text-white">
            L
          </span>
          <span>
            <span className="block text-xl font-bold tracking-tight">
              Local<span className="text-[#d69a6c]">Lift.</span>
            </span>
            <span className="mt-0.5 block text-[9px] uppercase tracking-[0.23em] text-[#a6b8ac]">
              Vendor workspace
            </span>
          </span>
        </a>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#91a69a]">
          Workspace
        </p>

        <nav className="space-y-1">
          {menu.map((item) => (
            <button
              key={item.label}
              onClick={() => setActive(item.label)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition ${
                active === item.label
                  ? "bg-[#f4efe5] !text-[#173d32] shadow-sm"
                  : "text-[#c3d0c6] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center text-base">
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {item.label === "Customer Enquiries" && newEnquiries > 0 && (
                <span className="rounded-full bg-[#b87548] px-2 py-0.5 text-[10px] font-bold text-white">
                  {newEnquiries}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <p className="text-sm font-semibold text-[#f4efe5]">
            Rooted in your community.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#a6b8ac]">
            Every local business deserves a place to grow.
          </p>
          <div className="mt-4 h-px bg-white/10" />
          <p className="mt-3 text-[10px] uppercase tracking-widest text-[#d69a6c]">
            LocalLift · Seller edition
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="border-b border-[#e8e0d4] bg-[#fffdf9] px-5 py-5 md:px-9">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#b87548]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#777c75]">
                  LocalLift / Seller workspace
                </p>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#173d32] md:text-[28px]">
                {active}
              </h1>
              <p className="mt-1 text-xs text-[#92948d]">
                Your business, your community, your growth.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedBusinessId ?? ""}
                onChange={(e) => setSelectedBusinessId(Number(e.target.value))}
                className="max-w-[220px] rounded-xl border border-[#e8e0d4] bg-[#f8f5ef] px-3 py-3 text-sm font-medium text-[#173d32] outline-none focus:border-[#b87548]"
              >
                {businesses.map((business) => (
                  <option key={business.id} value={business.id}>
                    {business.name} — {business.area}
                  </option>
                ))}
              </select>

              {currentBusiness && (
                <a
                  href={`/shop/${currentBusiness.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#173d32] px-4 py-3 text-xs font-semibold !text-white transition hover:bg-[#102d25]"
                >
                  View my shop ↗
                </a>
              )}
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {menu.map((item) => (
              <button
                key={item.label}
                onClick={() => setActive(item.label)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active === item.label
                    ? "bg-[#173d32] !text-white"
                    : "border border-[#e8e0d4] bg-white text-[#667168]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 md:p-9">
          {active === "Overview" && (
            <div className="space-y-7">
              <div className="relative overflow-hidden rounded-3xl bg-[#173d32] p-7 text-[#f4efe5] md:p-9">
                <div className="relative z-10 max-w-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#d69a6c]">
                    Your business at a glance
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                    Welcome back,
                    <br />
                    {currentBusiness?.name}.
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-[#d0dbd2]">
                    Keep your catalogue fresh, connect with customers and make your local presence count.
                  </p>
                  <button
                    onClick={() => setActive("Products")}
                    className="mt-6 rounded-xl bg-[#b87548] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#c88759]"
                  >
                    Manage your catalogue →
                  </button>
                </div>
                <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
                <div className="pointer-events-none absolute -bottom-36 right-24 h-72 w-72 rounded-full border-[35px] border-[#b87548]/10" />
                <span className="absolute bottom-7 right-9 hidden text-8xl text-white/[0.08] md:block">
                  L
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Listed products" value={products.length} note="Products in your catalogue" icon="▦" />
                <StatCard label="Total promotions" value={promotions.length} note="Offers created so far" icon="✳" />
                <StatCard label="Active offers" value={activePromotions} note="Currently enabled promotions" icon="◇" />
                <StatCard label="Average discount" value={`${averageDiscount}%`} note="Across saved promotions" icon="％" />
              </div>

              <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
                <section className={`${cardClass} p-6 md:p-7`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className={eyebrow}>Your store profile</p>
                      <h3 className="mt-2 text-xl font-bold text-[#173d32]">
                        Business snapshot
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#e8eee7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#315e49]">
                      {currentBusiness?.seller_type === "street_vendor" ? "Street vendor" : "Local business"}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-[#f7f3ec] p-4">
                      <p className="text-[10px] uppercase tracking-widest text-[#92948d]">Category</p>
                      <p className="mt-2 font-semibold text-[#173d32]">{currentBusiness?.category}</p>
                    </div>
                    <div className="rounded-xl bg-[#f7f3ec] p-4">
                      <p className="text-[10px] uppercase tracking-widest text-[#92948d]">Area</p>
                      <p className="mt-2 font-semibold text-[#173d32]">{currentBusiness?.area}</p>
                    </div>
                    <div className="rounded-xl bg-[#f7f3ec] p-4">
                      <p className="text-[10px] uppercase tracking-widest text-[#92948d]">Customer enquiries</p>
                      <p className="mt-2 font-semibold text-[#173d32]">{enquiries.length}</p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-[#777c75]">
                    Your store has {products.length} products and {activePromotions} active promotions.
                  </p>

                  {currentBusiness?.seller_type === "street_vendor" && (
                    <div className="mt-5 rounded-xl border border-[#d9e3d9] bg-[#f0f4ee] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#173d32]">Vendor status</p>
                          <p className="mt-1 text-xs text-[#667168]">
                            {currentBusiness.current_location || "Location not updated"}
                          </p>
                        </div>
                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${currentBusiness.is_available ? "bg-[#d9e9d9] text-[#285c39]" : "bg-[#f5e4df] text-[#9a493a]"}`}>
                          {currentBusiness.is_available ? "Available" : "Unavailable"}
                        </span>
                      </div>
                      <button onClick={() => setActive("Vendor Location")} className="mt-4 text-xs font-bold text-[#173d32] underline underline-offset-4">
                        Manage vendor location →
                      </button>
                    </div>
                  )}
                </section>

                <section className={`${cardClass} p-6 md:p-7`}>
                  <p className={eyebrow}>Quick actions</p>
                  <h3 className="mt-2 text-xl font-bold text-[#173d32]">Make something happen.</h3>
                  <div className="mt-5 space-y-3">
                    {[
                      ["＋", "Add a product", "Expand your catalogue", "Products"],
                      ["✳", "Create an offer", "Give customers a reason to visit", "Promotions"],
                      ["✉", "View enquiries", "Connect with customers", "Customer Enquiries"],
                      ["✧", "Ask the AI assistant", "Get practical business ideas", "AI Business Assistant"],
                    ].map(([icon, title, note, destination]) => (
                      <button
                        key={destination}
                        onClick={() => destination === "Products" ? setShowForm(true) : destination === "Promotions" ? setShowPromotionForm(true) : setActive(destination)}
                        className="flex w-full items-center gap-3 rounded-xl border border-[#eee8de] p-3 text-left transition hover:border-[#b87548] hover:bg-[#faf6ef]"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2eadf] text-lg text-[#a45f39]">{icon}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[#173d32]">{title}</span>
                          <span className="mt-1 block text-xs text-[#92948d]">{note}</span>
                        </span>
                        <span className="text-[#b87548]">→</span>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {active === "Products" && (
            <div>
              <SectionHeading eyebrow="Your catalogue" title="Products" description="Showcase what you offer. Keep your catalogue organised and up to date." />
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#777c75]">{products.length} products listed</p>
                <button onClick={() => setShowForm(true)} className={primaryButton}>＋ Add product</button>
              </div>

              <div className={`${cardClass} mb-6 flex flex-col gap-3 p-4 sm:flex-row`}>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your products..." className={inputClass} />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} sm:max-w-[220px]`}>
                  <option value="All">All categories</option>
                  {productCategories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>

              {productsLoading ? (
                <p className="py-16 text-center text-sm text-[#777c75]">Loading products...</p>
              ) : filteredProducts.length === 0 ? (
                <div className={`${cardClass} p-12 text-center`}>
                  <span className="text-4xl">▦</span>
                  <h3 className="mt-4 text-lg font-bold text-[#173d32]">No products found</h3>
                  <p className="mt-2 text-sm text-[#777c75]">Try another search or add your first product.</p>
                  <button onClick={() => setShowForm(true)} className={`${primaryButton} mt-5`}>＋ Add a product</button>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <article key={product.id} className={`${cardClass} group overflow-hidden`}>
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="h-48 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex h-48 items-center justify-center bg-[#e8eee7] text-5xl text-[#8da18e]">▦</div>
                      )}
                      <div className="p-5">
                        <p className={eyebrow}>{product.category}</p>
                        <div className="mt-2 flex items-start justify-between gap-3">
                          <h3 className="font-bold text-[#173d32]">{product.name}</h3>
                          <span className="shrink-0 text-base font-bold text-[#a45f39]">₹{Number(product.price).toFixed(2)}</span>
                        </div>
                        <button onClick={() => deleteProduct(product.id)} className="mt-5 w-full rounded-xl border border-[#ead8d1] py-2.5 text-xs font-semibold text-[#a14f40] transition hover:bg-[#fbefeb]">
                          Delete product
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {active === "Promotions" && (
            <div>
              <SectionHeading eyebrow="Offers & campaigns" title="Promotions" description="Create attractive offers and give customers another reason to choose your business." />
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#777c75]">Manage your saved offers</p>
                <button onClick={() => setShowPromotionForm(true)} className={primaryButton}>＋ Create promotion</button>
              </div>

              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard label="Total promotions" value={promotions.length} note="All saved offers" icon="✳" />
                <StatCard label="Active offers" value={activePromotions} note="Currently enabled" icon="◇" />
                <StatCard label="Average discount" value={`${averageDiscount}%`} note="Across saved promotions" icon="％" />
              </div>

              {promotionsLoading ? (
                <p className="py-12 text-center text-sm text-[#777c75]">Loading promotions...</p>
              ) : promotions.length === 0 ? (
                <div className={`${cardClass} p-12 text-center`}>
                  <span className="text-4xl">✳</span>
                  <h3 className="mt-4 text-lg font-bold text-[#173d32]">No promotions yet</h3>
                  <p className="mt-2 text-sm text-[#777c75]">Create your first offer to highlight a special deal.</p>
                  <button onClick={() => setShowPromotionForm(true)} className={`${primaryButton} mt-5`}>Create your first offer</button>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {promotions.map((promotion) => (
                    <article key={promotion.id} className={`${cardClass} overflow-hidden`}>
                      <div className="flex items-center justify-between bg-[#173d32] px-6 py-5 text-white">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d69a6c]">Special offer</p>
                          <p className="mt-1 text-3xl font-bold">{promotion.discount}% <span className="text-sm font-medium">OFF</span></p>
                        </div>
                        <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${promotion.active ? "bg-[#d9e9d9] text-[#285c39]" : "bg-white/15 text-white"}`}>
                          {promotion.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-bold text-[#173d32]">{promotion.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-[#777c75]">{promotion.description}</p>
                        <p className="mt-4 text-xs text-[#92948d]">{promotion.start_date} — {promotion.end_date}</p>
                        <div className="mt-5 flex gap-3">
                          <button onClick={() => togglePromotion(promotion)} className={`${secondaryButton} flex-1`}>
                            {promotion.active ? "Deactivate" : "Activate"}
                          </button>
                          <button onClick={() => deletePromotion(promotion.id)} className="flex-1 rounded-xl border border-[#ead8d1] px-4 py-2.5 text-sm font-semibold text-[#a14f40] hover:bg-[#fbefeb]">
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {active === "Customer Enquiries" && (
            <div>
              <SectionHeading eyebrow="Customer connections" title="Enquiries" description="Keep track of customer messages and follow up on requests." />
              <div className="mb-7 grid gap-4 sm:grid-cols-3">
                <StatCard label="Total enquiries" value={enquiries.length} note="All customer messages" icon="✉" />
                <StatCard label="New enquiries" value={newEnquiries} note="Waiting for your response" icon="◷" />
                <StatCard label="Resolved" value={enquiries.filter((item) => item.status.toLowerCase() === "resolved").length} note="Successfully handled" icon="✓" />
              </div>

              {enquiriesLoading ? (
                <div className={`${cardClass} p-10 text-center text-sm text-[#777c75]`}>Loading customer enquiries...</div>
              ) : enquiries.length === 0 ? (
                <div className={`${cardClass} p-12 text-center`}>
                  <span className="text-4xl">✉</span>
                  <h3 className="mt-4 text-lg font-bold text-[#173d32]">Your inbox is clear.</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777c75]">Customer messages sent to {currentBusiness?.name} will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enquiry) => (
                    <article key={enquiry.id} className={`${cardClass} p-5 md:p-6`}>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h3 className="font-bold text-[#173d32]">{enquiry.customer_name}</h3>
                          <p className="mt-1 text-sm text-[#777c75]">{enquiry.contact}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                          enquiry.status.toLowerCase() === "resolved"
                            ? "bg-[#e4eee3] text-[#315e49]"
                            : enquiry.status.toLowerCase() === "contacted"
                            ? "bg-[#e5edf3] text-[#3e6884]"
                            : "bg-[#f8eadc] text-[#9b6338]"
                        }`}>
                          {enquiry.status}
                        </span>
                      </div>
                      <div className="mt-5 rounded-xl bg-[#f7f3ec] p-4">
                        <p className="text-sm leading-6 text-[#4e574f]">{enquiry.message}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-[#92948d]">
                          <p>Received: {new Date(enquiry.created_at).toLocaleString()}</p>
                          {enquiry.product_id && <p className="mt-1">Product reference: #{enquiry.product_id}</p>}
                        </div>
                        <select value={enquiry.status} onChange={(e) => updateEnquiryStatus(enquiry.id, e.target.value)} className={`${inputClass} max-w-[180px]`}>
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {active === "Customer Reviews" && (
            <div>
              <SectionHeading eyebrow="Customer feedback" title="Reviews" description="See how customers are experiencing your business." />
              <div className="mb-6 grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
                <div className={`${cardClass} p-6`}>
                  <p className={eyebrow}>Overall rating</p>
                  <div className="mt-4 flex items-center gap-4">
                    <span className="text-5xl font-bold text-[#173d32]">{reviews.length ? averageRating.toFixed(1) : "—"}</span>
                    <div>
                      <p className="text-xl tracking-widest text-[#b87548]">{reviews.length ? "★".repeat(Math.round(averageRating)) : "☆☆☆☆☆"}</p>
                      <p className="mt-1 text-xs text-[#92948d]">Out of 5 stars</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm text-[#777c75]">Based on {reviews.length} customer {reviews.length === 1 ? "review" : "reviews"}.</p>
                </div>
                <div className={`${cardClass} p-6`}>
                  <h3 className="font-bold text-[#173d32]">Rating breakdown</h3>
                  <div className="mt-5 space-y-3">
                    {ratingCounts.map(({ rating, count }) => (
                      <div key={rating} className="flex items-center gap-3 text-xs">
                        <span className="w-10 text-[#777c75]">{rating} ★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eee9df]">
                          <div className="h-full rounded-full bg-[#b87548]" style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} />
                        </div>
                        <span className="w-7 text-right text-[#777c75]">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <section className={`${cardClass} p-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#173d32]">Recent customer reviews</h3>
                    <p className="mt-1 text-xs text-[#92948d]">Feedback submitted through your public LocalLift shop.</p>
                  </div>
                  <a href={currentBusiness ? `/shop/${currentBusiness.id}` : "/shop"} target="_blank" rel="noopener noreferrer" className={secondaryButton}>View public shop ↗</a>
                </div>

                {reviewsLoading ? (
                  <p className="py-12 text-center text-sm text-[#777c75]">Loading customer reviews...</p>
                ) : reviews.length === 0 ? (
                  <div className="py-12 text-center">
                    <span className="text-4xl">☆</span>
                    <h3 className="mt-3 font-bold text-[#173d32]">No reviews yet</h3>
                    <p className="mt-2 text-sm text-[#777c75]">Customer ratings and comments will appear here.</p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {reviews.map((review) => (
                      <article key={review.id} className="rounded-xl border border-[#eee8de] p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h4 className="font-bold text-[#173d32]">{review.customer_name}</h4>
                            <p className="mt-1 text-xs text-[#92948d]">{new Date(review.created_at).toLocaleString()}</p>
                          </div>
                          <span className="rounded-lg bg-[#f7efe3] px-3 py-2 text-sm font-semibold text-[#a45f39]">
                            {"★".repeat(Number(review.rating))}{"☆".repeat(5 - Number(review.rating))}
                            <span className="ml-2">{review.rating}/5</span>
                          </span>
                        </div>
                        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#596159]">
                          {review.comment || "No written comment provided."}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <p className="mt-4 text-xs text-[#92948d]">Ratings and comments are customer-submitted feedback. They are not verified-purchase ratings.</p>
            </div>
          )}

          {active === "Analytics" && (() => {
            const resolvedEnquiries = enquiries.filter((item) => item.status.toLowerCase() === "resolved").length;
            const contactedEnquiries = enquiries.filter((item) => item.status.toLowerCase() === "contacted").length;
            const responseRate = enquiries.length
              ? Math.round(((resolvedEnquiries + contactedEnquiries) / enquiries.length) * 100)
              : 0;

            const profileScore = [
              currentBusiness?.name,
              currentBusiness?.category,
              currentBusiness?.area,
            ].filter(Boolean).length / 3;

            const productScore = Math.min(products.length / 8, 1);
            const promotionScore = Math.min(activePromotions / 2, 1);
            const engagementScore = enquiries.length
              ? (resolvedEnquiries + contactedEnquiries) / enquiries.length
              : 0;

            const healthScore = Math.round(
              profileScore * 25 +
              productScore * 25 +
              promotionScore * 20 +
              engagementScore * 30
            );

            const categoryCounts = products.reduce<Record<string, number>>((acc, product) => {
              acc[product.category] = (acc[product.category] || 0) + 1;
              return acc;
            }, {});

            const recentActivity = [
              ...products.slice(0, 4).map((item) => ({
                label: `Product listed: ${item.name}`,
                date: item.created_at,
                type: "Product",
              })),
              ...promotions.slice(0, 4).map((item) => ({
                label: `Promotion: ${item.title}`,
                date: item.created_at,
                type: "Promotion",
              })),
              ...enquiries.slice(0, 4).map((item) => ({
                label: `Enquiry from ${item.customer_name}`,
                date: item.created_at,
                type: "Enquiry",
              })),
            ]
              .filter((item) => item.date)
              .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
              .slice(0, 6);

            return (
              <div>
                <SectionHeading eyebrow="Your business performance" title="Analytics" description="A snapshot of your catalogue, offers and customer engagement based on saved records." />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className={`${cardClass} p-5`}>
                    <p className="text-sm text-[#777c75]">Business health score</p>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="text-4xl font-bold text-[#173d32]">{healthScore}</span>
                      <span className="pb-1 text-xs text-[#92948d]">/100</span>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#eee9df]">
                      <div className="h-full rounded-full bg-[#b87548]" style={{ width: `${healthScore}%` }} />
                    </div>
                    <p className="mt-2 text-[10px] leading-4 text-[#92948d]">Profile, listings, offers and enquiry handling</p>
                  </div>
                  <StatCard label="Products listed" value={products.length} note={`Across ${Object.keys(categoryCounts).length} categories`} icon="▦" />
                  <StatCard label="Active promotions" value={activePromotions} note={`Of ${promotions.length} saved offers`} icon="✳" />
                  <StatCard label="Enquiry response rate" value={`${responseRate}%`} note="Contacted or resolved enquiries" icon="↗" />
                </div>

                <div className="mt-6 grid gap-5 xl:grid-cols-2">
                  <section className={`${cardClass} p-6`}>
                    <p className={eyebrow}>Catalogue insights</p>
                    <h3 className="mt-2 text-lg font-bold text-[#173d32]">Product category mix</h3>
                    <p className="mt-1 text-xs text-[#92948d]">How your current catalogue is distributed.</p>
                    {Object.keys(categoryCounts).length === 0 ? (
                      <p className="mt-6 text-sm text-[#777c75]">Add products to see your category breakdown.</p>
                    ) : (
                      <div className="mt-6 space-y-4">
                        {Object.entries(categoryCounts).map(([label, count]) => (
                          <div key={label}>
                            <div className="mb-2 flex justify-between text-xs">
                              <span className="font-medium text-[#4e574f]">{label}</span>
                              <span className="font-bold text-[#173d32]">{count}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#eee9df]">
                              <div className="h-full rounded-full bg-[#51745e]" style={{ width: `${(count / products.length) * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className={`${cardClass} p-6`}>
                    <p className={eyebrow}>Growth checklist</p>
                    <h3 className="mt-2 text-lg font-bold text-[#173d32]">Recommended next steps</h3>
                    <div className="mt-5 space-y-3 text-sm">
                      {products.length < 5 && <p className="rounded-xl bg-[#f8f0e4] p-4 text-[#80572f]">＋ Add more products so customers can discover a wider selection.</p>}
                      {activePromotions === 0 && <p className="rounded-xl bg-[#f8f0e4] p-4 text-[#80572f]">✳ Create an active offer to give customers a reason to visit.</p>}
                      {newEnquiries > 0 && <p className="rounded-xl bg-[#edf2f4] p-4 text-[#3e6884]">✉ You have {newEnquiries} new enquiries. Respond to them to improve customer service.</p>}
                      {enquiries.length > 0 && responseRate < 100 && <p className="rounded-xl bg-[#edf2f4] p-4 text-[#3e6884]">↗ Update enquiry statuses when you have contacted or resolved a customer request.</p>}
                      {products.length >= 5 && activePromotions > 0 && newEnquiries === 0 && <p className="rounded-xl bg-[#eaf1e8] p-4 text-[#315e49]">✓ Good progress. Keep your catalogue and offers up to date.</p>}
                      <button onClick={() => setActive("AI Business Assistant")} className={primaryButton}>Get tailored suggestions →</button>
                    </div>
                  </section>
                </div>

                <section className={`${cardClass} mt-6 p-6`}>
                  <p className={eyebrow}>Latest updates</p>
                  <h3 className="mt-2 text-lg font-bold text-[#173d32]">Recent activity</h3>
                  {recentActivity.length === 0 ? (
                    <p className="mt-4 text-sm text-[#777c75]">Your recent product, promotion and enquiry activity will appear here.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-[#eee8de]">
                      {recentActivity.map((item, index) => (
                        <div key={`${item.type}-${index}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2eadf] text-xs text-[#a45f39]">{item.type === "Product" ? "▦" : item.type === "Promotion" ? "✳" : "✉"}</span>
                            <div>
                              <p className="text-sm font-medium text-[#3f4941]">{item.label}</p>
                              <p className="mt-1 text-[10px] uppercase tracking-wider text-[#92948d]">{item.type}</p>
                            </div>
                          </div>
                          <span className="text-xs text-[#92948d]">{new Date(item.date!).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <p className="mt-4 text-xs leading-5 text-[#92948d]">
                  These insights are calculated from saved LocalLift records. They do not represent sales, revenue, footfall or customer conversion because those events are not currently tracked.
                </p>
              </div>
            );
          })()}

          {active === "AI Business Assistant" && (
            <div className="mx-auto max-w-4xl">
              <div className="relative overflow-hidden rounded-3xl bg-[#173d32] p-7 text-white md:p-9">
                <div className="relative z-10">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d69a6c]">LocalLift · AI assistant</p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Ideas for your next big move.</h2>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-[#d0dbd2]">
                    Get practical suggestions, product descriptions, promotion ideas and ways to improve your store using your saved business information.
                  </p>
                </div>
                <span className="absolute -right-5 -top-10 text-[190px] font-bold text-white/[0.05]">✧</span>
              </div>

              <section className={`${cardClass} mt-6 p-6 md:p-8`}>
                <p className={eyebrow}>Start with an idea</p>
                <h3 className="mt-2 font-bold text-[#173d32]">Try asking LocalLift AI</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "Suggest 3 low-cost ways to attract more local customers.",
                    "Create a promotion idea based on my products.",
                    "Write attractive descriptions for my products.",
                    "What should I improve first in my business?",
                  ].map((prompt) => (
                    <button key={prompt} onClick={() => askBusinessAssistant(prompt)} disabled={assistantLoading} className="rounded-full border border-[#e8e0d4] px-4 py-2.5 text-left text-xs text-[#596159] transition hover:border-[#b87548] hover:bg-[#f8f3eb] disabled:opacity-50">
                      {prompt}
                    </button>
                  ))}
                </div>

                <form onSubmit={(event) => { event.preventDefault(); void askBusinessAssistant(); }} className="mt-7">
                  <label className="mb-2 block text-sm font-semibold text-[#173d32]">Your question</label>
                  <textarea
                    value={assistantQuestion}
                    onChange={(event) => setAssistantQuestion(event.target.value)}
                    rows={4}
                    maxLength={1200}
                    placeholder="Example: Suggest a weekend offer for my cafe that is affordable and easy to run..."
                    className={inputClass}
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[10px] text-[#92948d]">Your business data is sent to the configured AI service to answer.</span>
                    <button type="submit" disabled={assistantLoading || !assistantQuestion.trim()} className={primaryButton}>
                      {assistantLoading ? "Thinking..." : "Generate suggestions →"}
                    </button>
                  </div>
                </form>
              </section>

              {(assistantLoading || assistantAnswer) && (
                <section className={`${cardClass} mt-5 p-6`}>
                  <div className="flex items-center gap-2">
                    <span className="text-xl text-[#b87548]">✧</span>
                    <h3 className="font-bold text-[#173d32]">LocalLift AI response</h3>
                  </div>
                  {assistantLoading ? (
                    <p className="mt-4 animate-pulse text-sm text-[#777c75]">Reviewing your business details and preparing suggestions...</p>
                  ) : (
                    <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#4e574f]">{assistantAnswer}</div>
                  )}
                </section>
              )}
              <p className="mt-4 text-xs text-[#92948d]">AI suggestions are starting points. Review prices, discounts and business decisions before using them.</p>
            </div>
          )}

          {active === "Vendor Location" && currentBusiness?.seller_type === "street_vendor" && (
            <div className="max-w-3xl">
              <SectionHeading eyebrow="Street vendor tools" title="Your location" description="Let nearby customers know where they can find you." />

              <section className={`${cardClass} p-6 md:p-8`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className={eyebrow}>Live availability</p>
                    <p className={`mt-2 text-lg font-bold ${currentBusiness.is_available ? "text-[#315e49]" : "text-[#a14f40]"}`}>
                      {currentBusiness.is_available ? "● Available for customers" : "● Currently unavailable"}
                    </p>
                    <p className="mt-1 text-xs text-[#92948d]">Control whether customers see you as available.</p>
                  </div>
                  <button onClick={toggleAvailability} className={`rounded-xl px-5 py-3 text-sm font-semibold !text-white transition ${currentBusiness.is_available ? "bg-[#a14f40] hover:bg-[#873d32]" : "bg-[#173d32] hover:bg-[#102d25]"}`}>
                    {currentBusiness.is_available ? "Mark unavailable" : "Mark available"}
                  </button>
                </div>

                <div className="my-7 h-px bg-[#eee8de]" />

                <div className="rounded-2xl border border-[#d9e3d9] bg-[#f0f4ee] p-5 md:p-6">
                  <p className={eyebrow}>GPS map location</p>
                  <h3 className="mt-2 text-lg font-bold text-[#173d32]">Save your current position</h3>
                  <p className="mt-2 text-sm leading-6 text-[#667168]">
                    Allow your browser to access your location to save your stall's GPS coordinates.
                  </p>
                  <button type="button" onClick={saveGpsLocation} disabled={gpsLoading} className={`${primaryButton} mt-5 w-full sm:w-auto`}>
                    {gpsLoading ? "Getting your location..." : "⌖ Use my current location"}
                  </button>

                  {currentBusiness.latitude !== null && currentBusiness.longitude !== null && (
                    <div className="mt-5 rounded-xl border border-[#d9e3d9] bg-white p-4 text-xs text-[#315e49]">
                      <p className="font-bold">✓ GPS coordinates saved</p>
                      <p className="mt-2">Latitude: {currentBusiness.latitude}</p>
                      <p className="mt-1">Longitude: {currentBusiness.longitude}</p>
                    </div>
                  )}
                </div>

                <form onSubmit={updateLocation} className="mt-7">
                  <p className={eyebrow}>Location description</p>
                  <label className="mt-2 mb-2 block text-sm font-semibold text-[#173d32]">Where can customers find you?</label>
                  <textarea
                    required
                    rows={3}
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="Example: Near Vijayanagar Metro Station, Bengaluru"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-[#92948d]">Enter a public landmark, street, market or nearby location.</p>
                  <button type="submit" disabled={locationSaving} className={`${primaryButton} mt-5 w-full`}>
                    {locationSaving ? "Updating..." : "Update my location"}
                  </button>
                </form>

                <div className="mt-7 border-t border-[#eee8de] pt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#777c75]">Last location update</p>
                  <p className="mt-2 text-sm text-[#777c75]">
                    {currentBusiness.last_location_update
                      ? new Date(currentBusiness.last_location_update).toLocaleString()
                      : "You haven't updated your location yet."}
                  </p>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102d25]/65 p-4 backdrop-blur-sm">
          <form onSubmit={addProduct} className="my-8 w-full max-w-lg rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-6 shadow-2xl md:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className={eyebrow}>Catalogue management</p>
                <h3 className="mt-2 text-2xl font-bold text-[#173d32]">Add a product</h3>
                <p className="mt-1 text-xs text-[#92948d]">Add something new to your store.</p>
              </div>
              <button type="button" onClick={() => setShowForm(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2eadf] text-xl text-[#596159] hover:bg-[#eadfce]">×</button>
            </div>

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Product name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vanilla Latte" className={`${inputClass} mb-5`} />

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Price (₹)</label>
            <input required type="number" min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Enter price" className={`${inputClass} mb-5`} />

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Category</label>
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className={`${inputClass} mb-5`}>
              {productCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Product image URL <span className="font-normal text-[#92948d]">(optional)</span></label>
            <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Paste an image URL" className={`${inputClass} mb-7`} />

            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className={`${secondaryButton} flex-1`}>Cancel</button>
              <button type="submit" disabled={saving} className={`${primaryButton} flex-1`}>{saving ? "Saving..." : "Save product"}</button>
            </div>
          </form>
        </div>
      )}

      {showPromotionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102d25]/65 p-4 backdrop-blur-sm">
          <form onSubmit={addPromotion} className="my-8 w-full max-w-lg rounded-3xl border border-[#e8e0d4] bg-[#fffdf9] p-6 shadow-2xl md:p-8">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <p className={eyebrow}>Campaign management</p>
                <h3 className="mt-2 text-2xl font-bold text-[#173d32]">Create promotion</h3>
                <p className="mt-1 text-xs text-[#92948d]">Give your customers something special.</p>
              </div>
              <button type="button" onClick={() => setShowPromotionForm(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2eadf] text-xl text-[#596159] hover:bg-[#eadfce]">×</button>
            </div>

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Offer title</label>
            <input required value={promotionTitle} onChange={(e) => setPromotionTitle(e.target.value)} placeholder="e.g. Weekend Special" className={`${inputClass} mb-5`} />

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Description</label>
            <textarea required value={promotionDescription} onChange={(e) => setPromotionDescription(e.target.value)} placeholder="Describe your offer..." rows={3} className={`${inputClass} mb-5`} />

            <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Discount (%)</label>
            <input required type="number" min="1" max="100" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="e.g. 20" className={`${inputClass} mb-5`} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#4e574f]">Start date</label>
                <input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#4e574f]">End date</label>
                <input required type="date" min={startDate || undefined} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button type="button" onClick={() => setShowPromotionForm(false)} className={`${secondaryButton} flex-1`}>Cancel</button>
              <button type="submit" disabled={saving} className={`${primaryButton} flex-1`}>{saving ? "Saving..." : "Save promotion"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
