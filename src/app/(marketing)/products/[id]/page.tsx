import Image from "next/image";
import Link from "next/link";
import { getProductById } from "@/lib/products";

type Props = { params: { id: string } };
export const revalidate = 60;

export default async function ProductDetail({ params }: Props) {
  const product = await getProductById(params.id);
  if (!product)
    return <div className="container mx-auto py-10">Product not found.</div>;

  const images = product.image.length
    ? product.image
    : ["/images/products/placeholder-image.jpg"];

  return (
    <div className="container mx-auto grid gap-8 py-10 md:grid-cols-2">
      <div>
        <Image
          src={images[0]}
          alt={product.name}
          width={900}
          height={700}
          className="w-full rounded-lg object-cover"
        />
        {images.length > 1 && (
          <div className="mt-4 grid grid-cols-4 gap-2">
            {images.slice(1, 5).map((src, i) => (
              <Image
                key={i}
                src={src}
                alt={`${product.name} ${i + 2}`}
                width={200}
                height={150}
                className="h-24 w-full rounded-md object-cover"
              />
            ))}
          </div>
        )}
      </div>

      <div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        {product.description && (
          <p className="mt-3 text-muted-foreground">{product.description}</p>
        )}
        <Link
          href={`/order?ref=${encodeURIComponent(product.id)}`}
          className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
        >
          Use this as reference
        </Link>
      </div>
    </div>
  );
}
