"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { createReview, updateReview, type Review } from "@/lib/reviews";
import { getAllProducts, type Product } from "@/lib/products";
import { ImageUrlEditor } from "@/components/ui/image-url-editor";
import { StarRatingInput } from "@/components/ui/star-rating-input";

const reviewSchema = z.object({
  nb_stars: z
    .number()
    .min(1, "La note doit être d'au moins 1 étoile")
    .max(5, "La note ne peut pas dépasser 5 étoiles"),
  comment: z.string().optional(),
  image: z.array(z.string().url("URL invalide")).optional(),
  product_id: z.string().min(1, "Le produit est requis"),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  review?: Review;
}

export function ReviewForm({ review }: ReviewFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const router = useRouter();

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      nb_stars: review?.nbStars || 5,
      comment: review?.comment || "",
      image: review?.image || [],
      product_id: review?.productId || "",
    },
  });

  const imageUrls = watch("image") || [];
  const selectedProductId = watch("product_id");
  const rating = watch("nb_stars");
  const comment = watch("comment");

  useEffect(() => {
    const loadProducts = async () => {
      const productsData = await getAllProducts();
      setProducts(productsData);
    };
    loadProducts();
  }, []);

  const onSubmit = async (data: ReviewFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("nb_stars", String(data.nb_stars));
      formData.append("comment", data.comment || "");
      formData.append("image", JSON.stringify(data.image || []));
      formData.append("product_id", data.product_id);

      if (review) {
        await updateReview(review.reviewId, formData);
        toast.success("Avis mis à jour avec succès");
      } else {
        await createReview(formData);
        toast.success("Avis créé avec succès");
      }
    } catch (error) {
      toast.error(
        review
          ? "Échec de la mise à jour de l'avis"
          : "Échec de la création de l'avis"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label>Produit *</Label>
        <Select
          value={selectedProductId}
          onValueChange={(value) => setValue("product_id", value)}
        >
          <SelectTrigger className={errors.product_id ? "border-red-500" : ""}>
            <SelectValue placeholder="Sélectionnez un produit" />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.product_id} value={product.product_id}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.product_id && (
          <p className="text-sm text-red-500">{errors.product_id.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Note *</Label>
        <StarRatingInput
          rating={rating}
          onChange={(value) => setValue("nb_stars", value)}
        />
        {errors.nb_stars && (
          <p className="text-sm text-red-500">{errors.nb_stars.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Commentaire</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setValue("comment", e.target.value)}
          placeholder="Saisissez le commentaire de l'avis"
          rows={4}
          className={errors.comment ? "border-red-500" : ""}
        />
        {errors.comment && (
          <p className="text-sm text-red-500">{errors.comment.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Images</Label>
        <ImageUrlEditor
          urls={imageUrls}
          onChange={(urls) => setValue("image", urls)}
          placeholder="Entrez l'URL de l'image"
        />
        {errors.image && (
          <p className="text-sm text-red-500">{errors.image.message}</p>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Enregistrement..."
            : review
            ? "Mettre à jour l'avis"
            : "Créer l'avis"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
