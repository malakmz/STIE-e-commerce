"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/products/product-card";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Item = {
  id: string;
  name: string;
  description: string | null;
  image: string[]; // from your lib
  priceLabel?: string | null;
};

export default function ProductsClient({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"az" | "za" | "new">("az");
  const [visible, setVisible] = useState(9);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = !q
      ? items
      : items.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.description ?? "").toLowerCase().includes(q)
        );

    if (sort === "az")
      out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "za")
      out = [...out].sort((a, b) => b.name.localeCompare(a.name));
    // “new” could sort by created_at if you add it later

    return out;
  }, [items, query, sort]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search (plain input if you don't use shadcn/ui yet) */}
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher des produits..."
          className="w-full sm:max-w-xs"
        />

        {/* Sort */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Trier:</label>
          <Select
            value={sort}
            onValueChange={(val) => setSort(val as "az" | "za" | "new")}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="az">Nom A–Z</SelectItem>
              <SelectItem value="za">Nom Z–A</SelectItem>
              <SelectItem value="new">Plus récents</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="rounded-lg border p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun produit ne correspond à votre recherche.
          </p>
        </div>
      )}

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((p) => (
          <ProductCard
            key={p.id}
            product={{
              id: p.id,
              name: p.name,
              description: p.description ?? "",
              image: p.image.length ? p.image : ["/images/products/images.png"], // fallback
              priceLabel: "Demander un devis",
            }}
          />
        ))}

        {/* Skeletons while you load more (just placeholders) */}
        {shown.length === 0 &&
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-lg border bg-muted/50"
            />
          ))}
      </div>

      {/* Load more */}
      {visible < filtered.length && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 8)}>
            Charger plus
          </Button>
        </div>
      )}
    </div>
  );
}
