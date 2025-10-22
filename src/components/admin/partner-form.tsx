"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createPartner, updatePartner, type Partner } from "@/lib/partners";

const schema = z.object({
  name: z.string().min(1, "Le nom est obligatoire").max(255, "Nom trop long"),
  website: z.string().url("URL invalide").optional().or(z.literal("")),
  logo: z.any().refine((v) => v === undefined || v instanceof FileList, "Fichier invalide").optional(),
});
type PartnerFormData = z.infer<typeof schema>;

export function PartnerForm({ partner }: { partner?: Partner }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<PartnerFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: partner?.name ?? "",
      website: partner?.website ?? "",
    },
  });

  const selected = watch("logo") as FileList | undefined;

  const onSubmit = async (data: PartnerFormData) => {
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", data.name);
      fd.append("website", data.website || "");

      // single file
      if (data.logo && data.logo instanceof FileList && data.logo.length > 0) {
        fd.append("logo", data.logo[0]);
      }

      if (partner) {
        await updatePartner(partner.partner_id, fd);
        toast.success("Partenaire mis à jour");
      } else {
        await createPartner(fd);
        toast.success("Partenaire créé");
      }
    } catch {
      toast.error(partner ? "Échec de la mise à jour" : "Échec de la création", {
        description: "Veuillez réessayer plus tard.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Nom *</Label>
        <Input id="name" {...register("name")} className={errors.name ? "border-red-500" : ""} />
        {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Site web</Label>
        <Input id="website" placeholder="https://…" {...register("website")} className={errors.website ? "border-red-500" : ""} />
        {errors.website && <p className="text-sm text-red-500">{String(errors.website.message)}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="logo">Logo</Label>
        <Input id="logo" type="file" accept="image/*" {...register("logo")} className={errors.logo ? "border-red-500" : ""} />
        {errors.logo && <p className="text-sm text-red-500">{String(errors.logo.message)}</p>}

        {partner?.logo && (
          <div className="flex items-center gap-3">
            <img src={partner.logo} alt="Logo actuel" className="h-10 w-10 rounded object-cover ring-1 ring-slate-200" />
            <span className="text-xs text-muted-foreground">Logo actuel</span>
          </div>
        )}

        {selected && selected.length > 0 && (
          <p className="text-xs text-muted-foreground">{selected[0].name}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement…" : partner ? "Mettre à jour" : "Créer"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
