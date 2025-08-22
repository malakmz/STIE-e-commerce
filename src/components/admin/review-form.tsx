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
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z.string().optional(),
  image: z.array(z.string().url("Invalid URL")).optional(),
  product_id: z.string().min(1, "Product is required"),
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
        toast.success("Review updated successfully");
      } else {
        await createReview(formData);
        toast.success("Review created successfully");
      }
    } catch (error) {
      toast.error(
        review ? "Failed to update review" : "Failed to create review"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label>Product *</Label>
        <Select
          value={selectedProductId}
          onValueChange={(value) => setValue("product_id", value)}
        >
          <SelectTrigger className={errors.product_id ? "border-red-500" : ""}>
            <SelectValue placeholder="Select a product" />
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
        <Label>Rating *</Label>
        <StarRatingInput
          rating={rating}
          onChange={(value) => setValue("nb_stars", value)}
        />
        {errors.nb_stars && (
          <p className="text-sm text-red-500">{errors.nb_stars.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Comment</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setValue("comment", e.target.value)}
          placeholder="Enter review comment"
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
          placeholder="Enter image URL"
        />
        {errors.image && (
          <p className="text-sm text-red-500">{errors.image.message}</p>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : review
            ? "Update Review"
            : "Create Review"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
