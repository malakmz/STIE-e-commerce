import Image from "next/image";
import Link from "next/link";
import { getProductById } from "@/lib/products";

type Props = { params: { id: string } };
export const revalidate = 60;

export default async function ProductDetail({ params }: Props) {
  const product = await getProductById(params.id);
  if (!product) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <p className="text-muted-foreground">Product not found.</p>
      </div>
    );
  }

  const images = product.image.length
    ? product.image
    : ["/images/products/images.png"];
  const hero = images[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/products" className="hover:underline">
          Products
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Main */}
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image / gallery */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-xl border bg-white shadow">
            <Image
              src={hero}
              alt={product.name}
              width={1200}
              height={900}
              className="h-auto w-full object-cover aspect-[4/3]"
              priority
            />
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.slice(1, 5).map((src, i) => (
                <Image
                  key={i}
                  src={src}
                  alt={`${product.name} ${i + 2}`}
                  width={300}
                  height={220}
                  className="h-24 w-full rounded-md object-cover border"
                />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-6">
          <header>
            <h1 className="text-3xl font-bold tracking-tight">
              {product.name}
            </h1>
            {product.description && (
              <p className="mt-2 text-base text-muted-foreground">
                {product.description}
              </p>
            )}
          </header>

          {/* Specs / tags – swap with real data later */}
          <section className="rounded-lg border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
              Typical specs
            </h2>
            <ul className="grid list-disc grid-cols-1 gap-2 pl-5 text-sm">
              <li>Custom dimensions & finishing</li>
              <li>CMYK/spot colors, food-safe inks</li>
              <li>MOQ based on material & size</li>
            </ul>
          </section>

          {/* CTA */}
          <div className="rounded-lg border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">
              Like this as a reference? Send us a request and we’ll contact you.
            </p>
            <Link
              href={`/order?ref=${encodeURIComponent(product.id)}`}
              className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-5 py-2 text-primary-foreground transition hover:bg-primary/90"
            >
              Use this as reference
            </Link>
          </div>
        </div>
      </div>

      {/* Similar products – optional placeholder */}
      <section className="mt-14">
        <h3 className="mb-4 text-lg font-semibold">Similar products</h3>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Replace with real data later */}
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
        </div>
      </section>
    </div>
  );
}
