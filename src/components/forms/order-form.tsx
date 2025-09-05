"use client";

import type React from "react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Upload, X, Package, Search } from "lucide-react";
import { ProductCatalog } from "@/components/products/product-catalog";

type Product = {
  productId: string;
  name: string;
  description: string | null;
  image: string[] | null;
  categoryId: string;
};

interface OrderFormProps {
  preSelectedProduct?: Product;
}

interface FormDataShape {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  message: string;
  selectedProduct?: Product;
  attachments: File[];
}

// ---- Client-side validation helpers (same rules as server) ----
type Field = "clientName" | "clientEmail" | "clientPhone" | "message" | "attachments";
type FieldErrors = Partial<Record<Field, string>>;

const MAX_FILE_MB = 10;
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RX = /^[0-9+()[\]\s.-]{6,}$/;

function validateLocal(d: FormDataShape): FieldErrors {
  const errors: FieldErrors = {};
  if (!d.clientName || d.clientName.trim().length < 5) {
    errors.clientName = "Veuillez saisir votre nom.";
  }
  if (!d.clientEmail || !EMAIL_RX.test(d.clientEmail)) {
    errors.clientEmail = "Adresse email invalide.";
  }
  if (!d.clientPhone || !PHONE_RX.test(d.clientPhone)) {
    errors.clientPhone = "Numéro de téléphone invalide.";
  }
  if (!d.message || d.message.trim().length < 10) {
    errors.message = "Décrivez votre projet (min. 10 caractères).";
  }
  if (d.attachments?.some((f) => f.size > MAX_FILE_MB * 1024 * 1024)) {
    errors.attachments = `Chaque fichier doit faire moins de ${MAX_FILE_MB} Mo.`;
  }
  return errors;
}

export function OrderForm({ preSelectedProduct }: OrderFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const [formData, setFormData] = useState<FormDataShape>({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    message: "",
    selectedProduct: preSelectedProduct,
    attachments: [],
  });

  const [errors, setErrors] = useState<FieldErrors>({});

  const handleInputChange = (field: keyof FormDataShape, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as Field]) {
      setErrors((e) => ({ ...e, [field]: undefined }));
    }
  };

  const handleProductSelect = (product: Product) => {
    setFormData((prev) => ({ ...prev, selectedProduct: product }));
    setCatalogOpen(false);
    toast.success(`${product.name} a été ajouté comme référence`);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter((file) => {
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`${file.name} dépasse la limite de ${MAX_FILE_MB}MB`);
        return false;
      }
      return true;
    });
    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...validFiles],
    }));
    if (errors.attachments) setErrors((e) => ({ ...e, attachments: undefined }));
  };

  const removeAttachment = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  setErrors({});

  // Client-side validation first
  const localErrors = validateLocal(formData);
  if (Object.keys(localErrors).length) {
    setErrors(localErrors);
    setIsSubmitting(false);
    return;
  }

  // Build multipart body
  const submitData = new FormData();
  submitData.append("clientName", formData.clientName);
  submitData.append("clientEmail", formData.clientEmail);
  submitData.append("clientPhone", formData.clientPhone);
  submitData.append("message", formData.message);
  if (formData.selectedProduct) {
    submitData.append("productId", formData.selectedProduct.productId);
    submitData.append("productName", formData.selectedProduct.name);
  }
  formData.attachments.forEach((file, index) => {
    submitData.append(`attachment_${index}`, file);
  });

  // Prepare the fetch promise so we can pass it to toast.promise
  const requestPromise = (async () => {
    const res = await fetch("/api/orders", { method: "POST", body: submitData });

    // Handle server-side validation errors
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      if (res.status === 400 && data?.errors) {
        setErrors(data.errors);
        throw new Error("Veuillez corriger les champs en rouge.");
      }
      throw new Error(data?.error || "Erreur lors de l'envoi de la commande.");
    }

    const data = await res.json();
    return data; // { orderRef, ... }
  })();

  // Show a loading → success/error toast sequence
  toast.promise(requestPromise, {
    loading: "Envoi de votre demande…",
    success: (data: any) => {
      // Optional: copy the ref automatically (comment out if you don’t want it)
      if (data?.orderRef && navigator?.clipboard) {
        navigator.clipboard.writeText(data.orderRef).catch(() => {});
      }
      return `Merci ! Référence: ${data.orderRef}. Un email de confirmation vous a été envoyé.`;
    },
    error: (err: any) => err?.message || "Échec de l'envoi. Réessayez.",
  });

  try {
    const result = await requestPromise;

    // Reset the form on success
    setFormData({
      clientName: "",
      clientEmail: "",
      clientPhone: "",
      message: "",
      selectedProduct: preSelectedProduct,
      attachments: [],
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  } finally {
    setIsSubmitting(false);
  }
};


  // Small helper to pick an image safely
  const productImg = (p?: Product) => {
    if (!p) return "/placeholder.svg";
    if (Array.isArray(p.image)) return p.image[0] ?? "/placeholder.svg";
    return p.image ?? "/placeholder.svg";
  };

  return (
    <div className="relative">
      {/* Emerald gradient header */}
      <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white py-10 -mt-20 pt-30">
        <div className="max-w-3xl mx-auto px-6">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Devis en Ligne</h1>
          <p className="mt-2 text-emerald-50">
            Demandez votre devis personnalisé pour vos besoins d'impression et d'emballage.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 -mt-8 pb-10">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Client Information */}
          <Card className="border-emerald-200/60 shadow-sm">
            <CardHeader className="border-b ">
              <CardTitle className="flex items-center gap-2 text-emerald-700">
                <Package className="h-5 w-5" />
                Informations Client
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName" className="text-emerald-900">Nom Complet</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => handleInputChange("clientName", e.target.value)}
                    placeholder="Votre nom complet"
                    aria-invalid={!!errors.clientName}
                    aria-describedby={errors.clientName ? "err-name" : undefined}
                    className={errors.clientName ? "border-red-500 focus-visible:ring-red-500" : "focus-visible:ring-emerald-500"}
                  />
                  {errors.clientName && (
                    <p id="err-name" className="text-sm text-red-600 mt-1">{errors.clientName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientPhone" className="text-emerald-900">Téléphone</Label>
                  <Input
                    id="clientPhone"
                    type="tel"
                    value={formData.clientPhone}
                    onChange={(e) => handleInputChange("clientPhone", e.target.value)}
                    placeholder="Ex. +216 12 345 678"
                    aria-invalid={!!errors.clientPhone}
                    aria-describedby={errors.clientPhone ? "err-phone" : undefined}
                    className={errors.clientPhone ? "border-red-500 focus-visible:ring-red-500" : "focus-visible:ring-emerald-500"}
                  />
                  {errors.clientPhone && (
                    <p id="err-phone" className="text-sm text-red-600 mt-1">{errors.clientPhone}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientEmail" className="text-emerald-900">Adresse Email</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  value={formData.clientEmail}
                  onChange={(e) => handleInputChange("clientEmail", e.target.value)}
                  placeholder="votre.email@exemple.com"
                  aria-invalid={!!errors.clientEmail}
                  aria-describedby={errors.clientEmail ? "err-email" : undefined}
                  className={errors.clientEmail ? "border-red-500 focus-visible:ring-red-500" : "focus-visible:ring-emerald-500"}
                />
                {errors.clientEmail && (
                  <p id="err-email" className="text-sm text-red-600 mt-1">{errors.clientEmail}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Product Reference */}
          <Card className="border-emerald-200/60 shadow-sm">
            <CardHeader className="border-b ">
              <CardTitle className="text-emerald-700">Référence Produit</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.selectedProduct ? (
                <div className="flex items-center gap-4 p-4 border rounded-lg bg-emerald-50/30 border-emerald-200">
                  <img
                    src={productImg(formData.selectedProduct)}
                    alt={formData.selectedProduct.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-emerald-900">{formData.selectedProduct.name}</h3>
                    <p className="text-sm text-emerald-800/70">{formData.selectedProduct.description}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                    onClick={() => setFormData((prev) => ({ ...prev, selectedProduct: undefined }))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Sheet open={catalogOpen} onOpenChange={setCatalogOpen}>
                  <SheetTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      Choisir une référence produit
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-full sm:max-w-2xl">
                    <SheetHeader className="bg-emerald-700">
                      <SheetTitle className="text-white">Catalogue Produits</SheetTitle>
                      <SheetDescription className="text-white">Sélectionnez un produit comme référence pour votre commande</SheetDescription>
                    </SheetHeader>
                    <ProductCatalog onProductSelect={handleProductSelect} />
                  </SheetContent>
                </Sheet>
              )}
            </CardContent>
          </Card>

          {/* Message */}
          <Card className="border-emerald-200/60 shadow-sm">
            <CardHeader className="border-b ">
              <CardTitle className="text-emerald-700">Description de votre projet</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="message" className="text-emerald-900">Message</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder="Décrivez votre projet : quantités, dimensions, couleurs, délais souhaités..."
                  rows={5}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "err-message" : undefined}
                  className={errors.message ? "border-red-500 focus-visible:ring-red-500" : "focus-visible:ring-emerald-500"}
                />
                {errors.message && (
                  <p id="err-message" className="text-sm text-red-600 mt-1">{errors.message}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* File Attachments */}
          <Card className="border-emerald-200/60 shadow-sm">
            <CardHeader className="border-b ">
              <CardTitle className="text-emerald-700">Pièces Jointes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-6 text-center border-emerald-300/80 hover:border-emerald-400 transition">
                <Upload className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
                <p className="text-sm text-emerald-900 mb-2">
                  Glissez-déposez vos fichiers ici ou cliquez pour sélectionner
                </p>
                <p className="text-xs text-emerald-800/70 mb-4">
                  Formats acceptés: PDF, JPG, PNG, AI, PSD (max {MAX_FILE_MB}MB par fichier)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.ai,.psd"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="border-emerald-300 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-800"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Sélectionner des fichiers
                </Button>
              </div>

              {errors.attachments && (
                <p className="text-sm text-red-600 mt-1">{errors.attachments}</p>
              )}

              {formData.attachments.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-emerald-900">Fichiers sélectionnés</Label>
                  <div className="space-y-2">
                    {formData.attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded border-emerald-200">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                            {file.type.split("/")[1]?.toUpperCase() || "FILE"}
                          </Badge>
                          <span className="text-sm text-emerald-900">{file.name}</span>
                          <span className="text-xs text-emerald-800/70">
                            ({(file.size / 1024 / 1024).toFixed(1)} MB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-emerald-800 hover:bg-emerald-50"
                          onClick={() => removeAttachment(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Envoi en cours..." : "Envoyer ma Demande de Devis"}
          </Button>
        </form>
      </div>
    </div>
  );
}
