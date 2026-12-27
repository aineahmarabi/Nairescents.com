"use client";
import { matchesGender, matchesWhenToWear } from "@/lib/types";
import { Suspense } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FilterBar from "@/components/ui/FilterBar";
import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/lib/types";

function toProductCard(p: any): Product {
  return {
    id: p._id,
    handle: p.handle ?? "",
    title: p.title,
    description: p.descriptionHtml ?? "",
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images.map((img: { url: string }) => img.url).filter(Boolean),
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

function CatalogContent() {
  const sp = useSearchParams();
  const all = useQuery(api.products.list, { status: "Active" });

  const products = useMemo(() => {
    if (!all) return null;
    let list = all.map(toProductCard);
    const brand = sp.get("brand");
    const gender = sp.get("gender");
    const whenToWear = sp.get("whenToWear");
    const inStock = sp.get("inStock");
    const sort = sp.get("sort");
    if (brand) list = list.filter((p) => p.brand === brand);
    if (gender) list = list.filter((p) => matchesGender(p.gender, gender));
    if (whenToWear) list = list.filter((p) => matchesWhenToWear(p.whenToWear, whenToWear));
    if (inStock !== null && inStock !== "") list = list.filter((p) => p.inStock === (inStock === "true"));
    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [all, sp]);

  return (
    <>
      {products === null ? (
        <div className="flex items-center gap-3 py-24 justify-center">
          <div className="w-5 h-5 border-2 border-[#C9A96E] border-t-transparent rounded-full animate-spin" />
          <span className="text-white/30 text-sm">Loading products…</span>
        </div>
      ) : (
        <>
          <FilterBar total={products.length} />
          {products.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-white/30 text-lg">No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 mt-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

export default function CatalogPage() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-white text-3xl sm:text-4xl font-bold tracking-tight mb-6">All Products</h1>
        <Suspense fallback={
          <div className="flex items-center gap-3 py-24 justify-center">
            <div className="w-5 h-5 border-2 border-[#C9A96E] border-t-transparent rounded-full animate-spin" />
            <span className="text-white/30 text-sm">Loading products…</span>
          </div>
        }>
          <CatalogContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
