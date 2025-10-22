"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createService, updateService, type Service } from "@/lib/services";

const serviceSchema = z.object({
  name: z
    .string()
    .min(1, "Le nom est obligatoire")
    .max(255, "Nom trop long"),
  description: z.string().optional(),
  // RHF fournit un FileList pour un <input type="file" multiple />
  images: z
    .any()
    .refine(
      (val) => val === undefined || val instanceof FileList,
      "Fichiers invalides"
    )
    .optional(),
});

type ServiceFormData = z.infer<typeof serviceSchema>;

interface ServiceFormProps {
  service?: Service;
}

export function ServiceForm({ service }: ServiceFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name || "",
      description: service?.description || "",
      // images: laissé vide par défaut; FileList est contrôlé par le navigateur
    },
  });

  const selectedFiles = watch("images") as FileList | undefined;

  const onSubmit = async (data: ServiceFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description || "");

      // Joindre chaque fichier sélectionné
      if (data.images && data.images instanceof FileList) {
        Array.from(data.images).forEach((file) => {
          formData.append("images", file); // côté API, lisez `images` (array)
        });
      }

      // Si vous souhaitez conserver d'anciennes images (URLs existantes) lors d'une édition,
      // vous pouvez aussi envoyer leurs URLs pour que l'API décide quoi faire.
      // formData.append("existing_images", JSON.stringify(service?.image ?? []));

      if (service) {
        await updateService(service.service_id, formData);
        toast.success("Service mis à jour", {
          description: "Le service a été mis à jour avec succès.",
        });
      } else {
        await createService(formData);
        toast.success("Service créé", {
          description: "Le service a été créé avec succès.",
        });
      }
    } catch (error) {
      toast.error(
        service
          ? "Échec de la mise à jour du service"
          : "Échec de la création du service",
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
        <Label htmlFor="name">Nom *</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="Saisissez le nom du service"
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
          placeholder="Entrez la description du service"
          rows={4}
          className={errors.description ? "border-red-500" : ""}
        />
        {errors.description && (
          <p className="text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Images</Label>
        <Input
          id="images"
          type="file"
          accept="image/*"
          multiple
          {...register("images")}
          className={errors.images ? "border-red-500" : ""}
        />
        {errors.images && (
          <p className="text-sm text-red-500">{String(errors.images.message)}</p>
        )}

        {/* Aperçu simple des fichiers sélectionnés */}
        {selectedFiles && selectedFiles.length > 0 && (
          <ul className="list-disc pl-5 text-sm text-muted-foreground">
            {Array.from(selectedFiles).map((file, idx) => (
              <li key={`${file.name}-${idx}`}>
                {file.name} ({Math.round(file.size / 1024)} Ko)
              </li>
            ))}
          </ul>
        )}

        {/* Si vous voulez afficher les images existantes lors de l'édition */}
        {service?.image?.length ? (
          <div className="space-y-1">
            <p className="text-sm font-medium">Images existantes</p>
            <div className="flex flex-wrap gap-3">
              {service.image.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Image existante ${i + 1}`}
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
            ? "Enregistrement…"
            : service
            ? "Mettre à jour le service"
            : "Créer le service"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
