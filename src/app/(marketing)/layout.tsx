import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import { getCategories } from "@/lib/categories";
import { Toaster } from "sonner";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getCategories();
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
