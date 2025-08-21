import { listProducts } from "@/lib/products";
import ProductsClient from "./_client";

export const revalidate = 60;

export default async function ProductsPage() {
  const items = await listProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* En-tête de page */}
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produits</h1>
          <p className="text-sm text-muted-foreground">
            Parcourez nos réalisations et utilisez n’importe quel article comme
            référence pour votre demande.
          </p>
        </div>
      </header>

      {/* Barre d’outils client + grille */}
      <ProductsClient items={items} />
    </div>
  );
}
