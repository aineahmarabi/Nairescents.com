"use client";
import GenderSection from "@/components/sections/GenderSection";

export default function MenSection() {
  return (
    <GenderSection
      gender="Men"
      eyebrow="For Him"
      heading="For Men"
      viewAllHref="/gender/men"
      emptyTitle="No men's products yet."
      emptySubtitle='Add products with gender "Men" in the admin to show them here.'
    />
  );
}
