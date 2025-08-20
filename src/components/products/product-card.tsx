import { Card, CardContent, CardFooter } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string[];
  priceLabel?: string;
};

export default function ProductCard({ product }: { product: ProductCardData }) {
  const imageUrl =
    Array.isArray(product.image) && product.image.length > 0
      ? product.image[0] // take first image
      : "/images/products/images.png";
  return (
    <Card className="overflow-hidden transition hover:shadow-lg">
      <Image
        src={imageUrl}
        alt={product.name}
        width={640}
        height={480}
        className="aspect-[4/3] h-auto w-full object-cover"
        priority
      />
      <CardContent>
        <h2 className="text-lg font-semibold">{product.name}</h2>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
        {product.priceLabel && (
          <p className="mt-2 font-medium text-primary">{product.priceLabel}</p>
        )}
      </CardContent>
      <CardFooter>
        <Link
          href={`/products/${product.slug}`}
          className="w-full rounded-md bg-primary px-4 py-2 text-center text-sm text-primary-foreground hover:bg-primary/90"
        >
          View details
        </Link>
      </CardFooter>
    </Card>
  );
}
