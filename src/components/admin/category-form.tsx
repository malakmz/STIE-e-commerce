"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  createCategory,
  updateCategory,
  type Category,
} from "@/lib/categories";
import { ImageUrlEditor } from "@/components/ui/image-url-editor";

const categorySchema = z.object({
  category_name: z
    .string()
    .min(1, "Category name is required")
    .max(255, "Name too long"),
  category_image: z.array(z.string().url("Invalid URL")).optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  category?: Category;
}

export function CategoryForm({ category }: CategoryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      category_name: category?.category_name || "",
      category_image: category?.category_image || [],
    },
  });

  const imageUrls = watch("category_image") || [];

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category_name", data.category_name);
      formData.append(
        "category_image",
        JSON.stringify(data.category_image || [])
      );

      if (category) {
        await updateCategory(category.category_id, formData);
        toast.success("Category updated successfully");
      } else {
        await createCategory(formData);
        toast.success("Category created successfully");
      }
    } catch (error) {
      toast.error(
        category ? "Failed to update category" : "Failed to create category",
        {
          description: "Please try again later",
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="category_name">Category Name *</Label>
        <Input
          id="category_name"
          {...register("category_name")}
          placeholder="Enter category name"
          className={errors.category_name ? "border-red-500" : ""}
        />
        {errors.category_name && (
          <p className="text-sm text-red-500">{errors.category_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Images</Label>
        <ImageUrlEditor
          urls={imageUrls}
          onChange={(urls) => setValue("category_image", urls)}
          placeholder="Enter image URL"
        />
        {errors.category_image && (
          <p className="text-sm text-red-500">
            {errors.category_image.message}
          </p>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : category
            ? "Update Category"
            : "Create Category"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
