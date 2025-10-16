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
    .min(1, "Le nom de la catégorie est requis")
    .max(255, "Nom trop long"),
  category_image: z.array(z.string().url("URL invalide")).optional(),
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
      category_name: category?.categoryName || "",
      category_image: category?.categoryImage || [],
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
        await updateCategory(category.categoryId, formData);
        toast.success("Catégorie mise à jour avec succès");
      } else {
        await createCategory(formData);
        toast.success("Catégorie créée avec succès");
      }
    } catch (error) {
      toast.error(
        category
          ? "Échec de la mise à jour de la catégorie"
          : "Échec de la création de la catégorie",
        {
          description: "Veuillez réessayer plus tard",
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="category_name">Nom de la catégorie *</Label>
        <Input
          id="category_name"
          {...register("category_name")}
          placeholder="Entrez le nom de la catégorie"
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
          placeholder="Entrez l'URL de l'image"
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
            ? "Enregistrement..."
            : category
            ? "Mettre à jour la catégorie"
            : "Créer la catégorie"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
