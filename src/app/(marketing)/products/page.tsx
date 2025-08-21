import { listProducts } from "@/lib/products";
import ProductsClient from "./_client";

export const revalidate = 60;

export default async function ProductsPage() {
  const items = await listProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Page header */}
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Browse our past work and use any item as a reference for your
            request.
          </p>
        </div>
      </header>

      {/* Client toolbar + grid */}
      <ProductsClient items={items} />
    </div>
  );
}
