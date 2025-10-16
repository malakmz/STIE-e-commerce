"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Edit,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";
import { deleteReview, deleteReviews, type Review } from "@/lib/reviews";
import type { Product } from "@/lib/products";
import { toast } from "sonner";
import { StarRating } from "@/components/ui/star-rating";

interface ReviewsDataTableProps {
  reviews: Review[];
  products: Product[];
  total: number;
  pages: number;
  currentPage: number;
  search: string;
  sort: string;
  order: string;
  selectedProduct: string;
  selectedStars: string;
}

export function ReviewsDataTable({
  reviews,
  products,
  total,
  pages,
  currentPage,
  search,
  sort,
  order,
  selectedProduct,
  selectedStars,
}: ReviewsDataTableProps) {
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState(search);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const updateSearchParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.push(`/admin/reviews?${params.toString()}`);
  };

  const handleSearch = () => {
    updateSearchParams({ search: searchValue || null, page: "1" });
  };

  const handleSort = (column: string) => {
    const newOrder = sort === column && order === "asc" ? "desc" : "asc";
    updateSearchParams({ sort: column, order: newOrder, page: "1" });
  };

  const handleProductFilter = (productId: string) => {
    updateSearchParams({ product: productId || null, page: "1" });
  };

  const handleStarsFilter = (stars: string) => {
    updateSearchParams({ stars: stars || null, page: "1" });
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedReviews(checked ? reviews.map((r) => r.reviewId) : []);
  };

  const handleSelectReview = (reviewId: string, checked: boolean) => {
    setSelectedReviews((prev) =>
      checked ? [...prev, reviewId] : prev.filter((id) => id !== reviewId)
    );
  };

  const handleDeleteReview = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteReview(id);
      toast.success("Avis supprimé avec succès");
    } catch (error) {
      toast.error("Échec de la suppression de l'avis");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteReviews(selectedReviews);
      setSelectedReviews([]);
      toast.success(`${selectedReviews.length} avis supprimés avec succès`);
    } catch (error) {
      toast.error("Échec de la suppression des avis");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Rechercher des avis..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-64"
          />
          <Button onClick={handleSearch} variant="outline" size="sm">
            <Search className="h-4 w-4" />
          </Button>
          <Select value={selectedProduct} onValueChange={handleProductFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrer par produit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les Produits</SelectItem>
              {products.map((product) => (
                <SelectItem key={product.product_id} value={product.product_id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStars} onValueChange={handleStarsFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Stars" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes Etoiles</SelectItem>
              <SelectItem value="5">5 Etoiles</SelectItem>
              <SelectItem value="4">4 Etoiles</SelectItem>
              <SelectItem value="3">3 Etoiles</SelectItem>
              <SelectItem value="2">2 Etoiles</SelectItem>
              <SelectItem value="1">1 Etoiles</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {selectedReviews.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={isDeleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer la sélection ({selectedReviews.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer Avis</AlertDialogTitle>
                <AlertDialogDescription>
                  Etes-vous sûr de vouloir supprimer {selectedReviews.length}{" "}
                  les avis sélectionnés ? Cette action est irréversible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleBulkDelete}>
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={
                    selectedReviews.length === reviews.length &&
                    reviews.length > 0
                  }
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("nbStars")}
                  className="h-auto p-0 font-semibold"
                >
                  Evaluation
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("product_name")}
                  className="h-auto p-0 font-semibold"
                >
                  Produit
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Commentaire</TableHead>
              <TableHead>Images</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  Aucun avis trouvé
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.reviewId}>
                  <TableCell>
                    <Checkbox
                      checked={selectedReviews.includes(review.reviewId)}
                      onCheckedChange={(checked) =>
                        handleSelectReview(review.reviewId, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <StarRating rating={review.nbStars} readonly />
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {review.productName || "Unknown Product"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {review.comment ? (
                      <span className="text-sm text-gray-600">
                        {review.comment.length > 100
                          ? `${review.comment.substring(0, 100)}...`
                          : review.comment}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">
                        Pas de commentaires
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {review.image && review.image.length > 0 ? (
                      <Badge variant="secondary">
                        {review.image.length} images
                      </Badge>
                    ) : (
                      <span className="text-sm text-gray-400">
                        Pas d'images
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Link href={`/admin/reviews/${review.reviewId}`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isDeleting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer Avis</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer cet avis ?
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleDeleteReview(review.reviewId)
                              }
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Affichage {(currentPage - 1) * 10 + 1} à{" "}
            {Math.min(currentPage * 10, total)} sur {total} avis
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateSearchParams({ page: String(currentPage - 1) })
              }
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm">
              Page {currentPage} sur {pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateSearchParams({ page: String(currentPage + 1) })
              }
              disabled={currentPage >= pages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
