"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Filter, X, Loader2 } from "lucide-react";
import { getCategories, type Category } from "@/lib/categories";
import { getProducts } from "@/lib/products";

type Product = {
  productId: string;
  name: string;
  description: string | null;
  image: string[] | null;
  categoryId: string;
};

interface ProductCatalogProps {
  onProductSelect: (product: Product) => void;
}

export function ProductCatalog({ onProductSelect }: ProductCatalogProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const load = async () => {
      try {
        const [cats, prods] = await Promise.all([getCategories(), getProducts()]);
        setCategories(cats);
        setProducts(prods);
      } catch (err) {
        console.error("Error loading catalog data:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Debounce search for smoother UX
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Derived filtered list (instead of keeping a second state)
  const filteredProducts = useMemo(() => {
    let list = products;
    if (selectedCategory) {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }
    if (debouncedQuery) {
      list = list.filter((p) =>
        `${p.name} ${p.description ?? ""}`.toLowerCase().includes(debouncedQuery)
      );
    }
    return list;
  }, [products, selectedCategory, debouncedQuery]);

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategory((prev) => (prev === categoryId ? "" : categoryId));
  };

  const imgSrc = (p: Product) => {
    const arr = Array.isArray(p.image) ? p.image : [];
    return (arr && arr.length > 0 ? arr[0] : "/placeholder.svg") as string;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2 text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p>Chargement du catalogue…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-2 sm:px-4 md:px-6 pt-2">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
        <Input
          placeholder="Rechercher un produit…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10 h-11 border-emerald-200 focus-visible:ring-emerald-500"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Effacer la recherche"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-emerald-50 text-emerald-700"
            onClick={() => setSearchQuery("")}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Filters */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-emerald-800">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filtrer par catégorie</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* "All" pill */}
          <Badge
            role="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-full px-3 py-1 cursor-pointer border ${
              selectedCategory === ""
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            }`}
          >
            Toutes
          </Badge>

          {categories.map((c) => (
            <Badge
              key={c.categoryId}
              role="button"
              onClick={() => handleCategoryToggle(c.categoryId)}
              className={`rounded-full px-3 py-1 cursor-pointer border ${
                selectedCategory === c.categoryId
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              }`}
            >
              {c.categoryName}
            </Badge>
          ))}

          {(selectedCategory || searchQuery) && (
            <Button
              type="button"
              variant="ghost"
              className="ml-auto text-emerald-700 hover:bg-emerald-50 hover:text-emerald-700"
              onClick={() => {
                setSelectedCategory("");
                setSearchQuery("");
              }}
            >
              Réinitialiser
            </Button>
          )}
        </div>
      </div>

      {/* Results meta */}
      <div className="text-xs text-emerald-800/70">
        {filteredProducts.length} produit{filteredProducts.length > 1 ? "s" : ""} trouvé
        {selectedCategory ? " • catégorie filtrée" : ""}
        {debouncedQuery ? " • recherche active" : ""}
      </div>

      {/* Products Grid */}
      <ScrollArea className="h-[28rem]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pr-2">
          {filteredProducts.map((product) => {
            // derive up to 2 small “specs” badges from description
            const specs =
              typeof product.description === "string"
                ? product.description
                    .split(/[,•;|]/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 2)
                : [];

            return (
              <Card
                key={product.productId}
                className="cursor-pointer border-emerald-100 hover:border-emerald-300/80 transition-colors rounded-xl shadow-sm hover:shadow-md bg-white/70"
              >
                <CardContent className="p-5">
                  <div className="flex gap-4">
                    <img
                      src={imgSrc(product)}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-md border border-emerald-100 bg-white"
                    />

                    <div className="flex-1 space-y-2">
                      <h3 className="font-semibold text-emerald-900 leading-tight">
                        {product.name}
                      </h3>

                      <p className="text-sm text-emerald-800/70 line-clamp-2">
                        {product.description}
                      </p>
                      <Button
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => onProductSelect(product)}
                      >
                        Sélectionner
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-10">
            <p className="text-emerald-800/70">Aucun produit trouvé</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
