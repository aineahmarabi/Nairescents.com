"use client";
import GenderSection from "@/components/sections/GenderSection";

export default function WomenSection() {
  return (
    <GenderSection
      gender="Women"
      eyebrow="For Her"
      heading="For Women"
      viewAllHref="/gender/women"
      emptyTitle="No women's products yet."
      emptySubtitle='Add products with gender "Women" in the admin to show them here.'
    />
  );
}
