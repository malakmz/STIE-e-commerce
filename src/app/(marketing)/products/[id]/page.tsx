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
        <p className="text-muted-foreground">Produit introuvable.</p>
      </div>
    );
  }

  const images = product.image.length
    ? product.image
    : ["/images/products/images.png"];
  const hero = images[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Fil d'Ariane */}
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          Accueil
        </Link>
        <span className="mx-2">/</span>
        <Link href="/products" className="hover:underline">
          Produits
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Principal */}
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image / galerie */}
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

          {/* Vignettes */}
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

        {/* Infos */}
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

          {/* Caractéristiques / tags – à remplacer par de vraies données plus tard */}
          <section className="rounded-lg border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
              Caractéristiques habituelles
            </h2>
            <ul className="grid list-disc grid-cols-1 gap-2 pl-5 text-sm">
              <li>Dimensions et finitions personnalisées</li>
              <li>
                Couleurs CMJN/tons directs, encres aptes au contact alimentaire
              </li>
              <li>Quantité minimale selon le matériau et la taille</li>
            </ul>
          </section>

          {/* Appel à l'action */}
          <div className="rounded-lg border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">
              Cette référence vous convient ? Envoyez-nous une demande et nous
              vous contacterons.
            </p>
            <Link
              href={`/order?ref=${encodeURIComponent(product.id)}`}
              className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-5 py-2 text-primary-foreground transition hover:bg-primary/90"
            >
              Utiliser comme référence
            </Link>
          </div>
        </div>
      </div>

      {/* Produits similaires – espace réservé */}
      <section className="mt-14">
        <h3 className="mb-4 text-lg font-semibold">Produits similaires</h3>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* À remplacer par de vraies données plus tard */}
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
          <div className="h-40 rounded-lg border bg-white shadow-sm" />
        </div>
      </section>
    </div>
  );
}
