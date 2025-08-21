import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer"
import { getCategories } from "@/lib/categories";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const categories = await getCategories()
  return (
    <>
      <SiteHeader categories={categories} />
      <main className="container mx-auto py-8">{children}</main>
      <SiteFooter categories={categories}/>
    </>
  );
}
