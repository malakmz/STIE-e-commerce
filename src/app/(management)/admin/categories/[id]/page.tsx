import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryForm } from "@/components/admin/category-form";
import { getCategory } from "@/lib/categories";

export default async function EditCategoryPage({
  params,
}: {
  params: { id: string };
}) {
  const category = await getCategory(params.id);

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Modifier une Catégorie
        </h1>
        <p className="text-gray-600">
          Mettre à jour les informations de la Catégorie
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails de la Catégorie</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryForm category={category} />
        </CardContent>
      </Card>
    </div>
  );
}
