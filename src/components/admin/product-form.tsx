"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createProduct, updateProduct, type Product } from "@/lib/products";
import { getAllCategories, type Category } from "@/lib/categories";
import { ImageUrlEditor } from "@/components/ui/image-url-editor";
import { toast } from "sonner";

const productSchema = z.object({
  name: z.string().min(1, "Le nom est requis").max(255, "Nom trop long"),
  description: z.string().optional(),
  image: z.array(z.string().url("URL invalide")).optional(),
  category_id: z.string().min(1, "La catégorie est requise"),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || "",
      description: product?.description || "",
      image: product?.image || [],
      category_id: product?.category_id || "",
    },
  });

  const imageUrls = watch("image") || [];
  const selectedCategoryId = watch("category_id");

  useEffect(() => {
    const loadCategories = async () => {
      const categoriesData = await getAllCategories();
      setCategories(categoriesData);
    };
    loadCategories();
  }, []);

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description || "");
      formData.append("image", JSON.stringify(data.image || []));
      formData.append("category_id", data.category_id);

      if (product) {
        await updateProduct(product.product_id, formData);
        toast.success("Produit mis à jour avec succès");
      } else {
        await createProduct(formData);
        toast.success("Produit créé avec succès");
      }
    } catch (error) {
      toast.error(
        product
          ? "Échec de la mise à jour du produit"
          : "Échec de la création du produit"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Nom *</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="Entrez le nom du produit"
          className={errors.name ? "border-red-500" : ""}
        />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          placeholder="Entrez la description du produit"
          rows={4}
          className={errors.description ? "border-red-500" : ""}
        />
        {errors.description && (
          <p className="text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Catégorie *</Label>
        <Select
          value={selectedCategoryId}
          onValueChange={(value) => setValue("category_id", value)}
        >
          <SelectTrigger className={errors.category_id ? "border-red-500" : ""}>
            <SelectValue placeholder="Sélectionnez une catégorie" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.categoryId} value={category.categoryId}>
                {category.categoryName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category_id && (
          <p className="text-sm text-red-500">{errors.category_id.message}</p>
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
            : product
            ? "Mettre à jour le produit"
            : "Créer le produit"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
