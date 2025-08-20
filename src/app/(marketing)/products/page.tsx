import ProductCard from "@/components/products/product-card";
import { listProducts } from "@/lib/products";

export const revalidate = 60; // optional ISR

export default async function ProductsPage() {
  const items = await listProducts();

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold">Products</h1>

      {items.length === 0 ? (
        <p className="text-muted-foreground">No products yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={{
                id: p.id,
                slug: p.id, // since the card expects slug, pass id here
                name: p.name,
                description: p.description ?? "",
                image: p.image.length
                  ? p.image
                  : ["/images/products/placeholder-image.jpg"],
                priceLabel: "Request a quote",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
