import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import { getAllCategories, type Category } from "@/lib/categories"; // 👈 import type from SAME module
import { Toaster } from "sonner";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // categories will already be Category[] from lib/categories
  const categories: Category[] = await getAllCategories();

  return (
    <>
      <SiteHeader categories={categories} />
      <main className="container mx-auto py-8">
        {children}
        <Toaster richColors position="top-right" />
      </main>
      <SiteFooter categories={categories} />
    </>
  );
}
