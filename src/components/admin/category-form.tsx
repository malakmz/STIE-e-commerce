"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; // only if you later add desc
import { toast } from "sonner";
import { createCategory, updateCategory, type Category } from "@/lib/categories";

const categorySchema = z.object({
  category_name: z
    .string()
    .min(1, "Le nom de la catégorie est obligatoire")
    .max(255, "Nom trop long"),
  // FileList from <input type="file" multiple />
  category_images: z
    .any()
    .refine(
      (val) => val === undefined || val instanceof FileList,
      "Fichiers invalides"
    )
    .optional(),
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
    watch,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      category_name: category?.categoryName || "",
      // category_images is controlled by the browser; no default
    },
  });

  const selectedFiles = watch("category_images") as FileList | undefined;

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category_name", data.category_name);

      if (data.category_images && data.category_images instanceof FileList) {
        Array.from(data.category_images).forEach((file) => {
          formData.append("images", file); // clé unifiée "images"
        });
      }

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
        <Label htmlFor="category_images">Images</Label>
        <Input
          id="category_images"
          type="file"
          accept="image/*"
          multiple
          {...register("category_images")}
          className={errors.category_images ? "border-red-500" : ""}
        />
        {errors.category_images && (
          <p className="text-sm text-red-500">
            {String(errors.category_images.message)}
          </p>
        )}

        {/* Aperçu simple */}
        {selectedFiles && selectedFiles.length > 0 && (
          <ul className="list-disc pl-5 text-sm text-muted-foreground">
            {Array.from(selectedFiles).map((file, i) => (
              <li key={`${file.name}-${i}`}>
                {file.name} ({Math.round(file.size / 1024)} Ko)
              </li>
            ))}
          </ul>
        )}

        {/* Images existantes */}
        {category?.categoryImage?.length ? (
          <div className="space-y-1">
            <p className="text-sm font-medium">Images existantes</p>
            <div className="flex flex-wrap gap-3">
              {category.categoryImage.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Image ${i + 1}`}
                  className="h-16 w-16 rounded object-cover border"
                />
              ))}
            </div>
          </div>
        ) : null}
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
