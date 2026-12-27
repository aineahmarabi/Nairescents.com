"use client";
import { matchesWhenToWear } from "@/lib/types";
import { Suspense, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackButton from "@/components/ui/BackButton";
import FilterBar from "@/components/ui/FilterBar";
import ProductCard from "@/components/ui/ProductCard";
import { BRANDS } from "@/lib/types";
import type { Product } from "@/lib/types";
import Link from "next/link";

const ease = [0.16, 1, 0.3, 1] as const;

// Brands without an entry here have no logo file yet and show as a text wordmark
const BRAND_LOGO_SLUG: Record<string, string> = {
  "Lattafa": "lattafa",
  "Fragrance World": "fragrance-world",
  "French Avenue": "french-avenue",
  "Maison Alhambra": "maison-alhambra",
  "Ard Al Zaafaran": "ard-al-zaafaran",
};

function toProductCard(p: any): Product {
  return {
    id: p._id,
    handle: p.handle ?? "",
    title: p.title,
    description: p.descriptionHtml ?? "",
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images.map((img: any) => img.url).filter(Boolean),
    brand: (p.brand ?? "") as Product["brand"],
    gender: (p.gender ?? "") as Product["gender"],
    whenToWear: (p.whenToWear ?? []) as Product["whenToWear"],
    size: p.size ?? "",
    sku: p.sku ?? "",
    inventory: p.inventory ?? 0,
    trackInventory: p.trackInventory ?? false,
    inStock: p.inStock ?? true,
    sellWhenOutOfStock: p.sellWhenOutOfStock ?? false,
    status: p.status as "Active" | "Draft",
    tags: {
      bestSeller: p.tags.includes("Best Seller"),
      newIn: p.tags.includes("New In"),
      featured: p.tags.includes("Featured"),
    },
    createdAt: "",
    updatedAt: "",
  };
}

function BrandsContent() {
  const sp = useSearchParams();
  const activeBrand = sp.get("brand") ?? undefined;
  const all = useQuery(api.products.list, { status: "Active" });

  const products = useMemo(() => {
    if (!all) return null;
    let list = all.map(toProductCard);
    if (activeBrand) list = list.filter((p) => p.brand === activeBrand);
    const whenToWear = sp.get("whenToWear");
    const inStock = sp.get("inStock");
    const sort = sp.get("sort");
    if (whenToWear) list = list.filter((p) => matchesWhenToWear(p.whenToWear, whenToWear));
    if (inStock !== null && inStock !== "") list = list.filter((p) => p.inStock === (inStock === "true"));
    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [all, sp, activeBrand]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <BackButton />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 mb-8">
        <h1 className="text-white text-3xl sm:text-4xl font-bold tracking-tight">Shop by Brands</h1>

        {/* Brand logos — every available logo for "All Brands", one featured for a selected brand */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBrand ?? "all"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="flex flex-wrap items-center gap-x-7 gap-y-3"
          >
            {activeBrand && !BRAND_LOGO_SLUG[activeBrand] ? (
              <span className="text-[#C9A96E] text-2xl sm:text-3xl font-semibold tracking-tight">{activeBrand}</span>
            ) : activeBrand ? (
              <Image
                src={`/brand-logos/${BRAND_LOGO_SLUG[activeBrand]}-gold-transparent.png`}
                alt={activeBrand}
                width={200}
                height={120}
                className="h-16 sm:h-20 w-auto object-contain"
              />
            ) : (
              BRANDS.filter((b) => BRAND_LOGO_SLUG[b]).map((b) => (
                <Image
                  key={b}
                  src={`/brand-logos/${BRAND_LOGO_SLUG[b]}-gold-transparent.png`}
                  alt={b}
                  width={140}
                  height={90}
                  className="h-12 sm:h-14 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity"
                />
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Brand pills */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          href="/brands"
          className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
            !activeBrand
              ? "bg-[#C9A96E] border-[#C9A96E] text-[#0B3D33]"
              : "border-white/20 text-white/60 hover:border-[#C9A96E] hover:text-[#C9A96E]"
          }`}
        >
          All Brands
        </Link>
        {BRANDS.map((b) => (
          <Link
            key={b}
            href={`/brands?brand=${encodeURIComponent(b)}`}
            className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
              activeBrand === b
                ? "bg-[#C9A96E] border-[#C9A96E] text-[#0B3D33]"
                : "border-white/20 text-white/60 hover:border-[#C9A96E] hover:text-[#C9A96E]"
            }`}
          >
            {b}
          </Link>
        ))}
      </div>

      <FilterBar total={products?.length ?? 0} hideBrand />

      {products === null ? (
        <div className="py-24 text-center">
          <p className="text-white/30 text-lg">Loading...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-white/30 text-lg">
            {activeBrand ? `No products from ${activeBrand} yet.` : "No products yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 mt-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function BrandsPage() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <Suspense fallback={<div className="py-24 text-center text-white/30">Loading...</div>}>
        <BrandsContent />
      </Suspense>
      <Footer />
    </>
  );
}
