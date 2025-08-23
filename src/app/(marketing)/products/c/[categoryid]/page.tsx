import Image from "next/image";
import { notFound } from "next/navigation";
import ProductCard from "@/components/products/product-card";
import { getProductsByCategory } from "@/lib/products";
// If you added the storefront helper I suggested:
import { getStorefrontCategoryById } from "@/lib/categories";

export const revalidate = 60;

type Props = { params: { categoryid: string } };

export async function generateMetadata({ params }: Props) {
  const cat = await getStorefrontCategoryById(params.categoryid);
  if (!cat) return {};
  return {
    title: `${cat.name} — Produits`,
    description: `Produits dans la catégorie ${cat.name}.`,
    openGraph: { images: cat.image.slice(0, 1) },
  };
}

export default async function CategoryPage({ params }: Props) {
  const [category, items] = await Promise.all([
    getStorefrontCategoryById(params.categoryid),
    getProductsByCategory(params.categoryid),
  ]);

  if (!category) return notFound();

  const heroImage = category.image[0] ?? "/images/categories/placeholder.png";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* HERO */}
      <section className="relative mb-8 overflow-hidden rounded-2xl border">
        <div className="absolute inset-0">
          <Image
            src={heroImage}
            alt={category.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10" />
        </div>
        <div className="relative z-10 p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {category.name}
          </h1>
          <p className="mt-2 text-white/80">
            Découvrez nos produits dans la catégorie « {category.name} ».
          </p>
        </div>
      </section>

      {/* GRID */}
      {items.length === 0 ? (
        <div className="rounded-lg border p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun produit dans cette catégorie pour le moment.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={{
                id: p.id,
                name: p.name,
                description: p.description ?? "",
                image: p.image.length
                  ? p.image
                  : ["/images/products/images.png"],
                priceLabel: "Demander un devis",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
