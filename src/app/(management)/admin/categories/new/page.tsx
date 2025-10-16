import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryForm } from "@/components/admin/category-form";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Ajouter une nouvelle Catégorie
        </h1>
        <p className="text-gray-600">
          Créer une nouvelle Catégorie de Produits
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails de la Catégorie</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryForm />
        </CardContent>
      </Card>
    </div>
  );
}
