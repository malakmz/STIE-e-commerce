"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

type ContactType = "existing-order" | "general-contact";

interface FormData {
  client_name: string;
  client_phone: string;
  client_email: string;
  contact_type: ContactType;
  order_request_id?: string;
  message: string;
}

type Errors = Partial<Record<keyof FormData, string>>;

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    client_name: "",
    client_phone: "",
    client_email: "",
    contact_type: "general-contact",
    order_request_id: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // ✅ Client-side validation (fills inline errors + toast)
    const newErrors: Errors = {};
    if (!formData.client_name.trim()) {
      newErrors.client_name = "Merci de saisir votre nom complet.";
    }
    if (!/^\+?\d{8}$/.test(formData.client_phone.trim())) {
      newErrors.client_phone = "Entrez un numéro valide.";
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.client_email.trim())) {
      newErrors.client_email = "Merci de saisir une adresse email valide.";
    }
    if (
      formData.contact_type === "existing-order" &&
      !formData.order_request_id?.trim()
    ) {
      newErrors.order_request_id =
        "Vous devez fournir votre numéro de commande.";
    }
    if (!formData.message.trim()) {
      newErrors.message = "Merci de saisir un message.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Formulaire incomplet", {
        description: "Veuillez corriger les champs en rouge.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          client_name: formData.client_name.trim(),
          client_phone: formData.client_phone.trim(),
          client_email: formData.client_email.trim(),
          order_request_id: formData.order_request_id?.trim() || undefined,
          message: formData.message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error("Erreur", {
          description:
            data?.error ??
            "Une erreur s'est produite lors de l'envoi du message.",
        });
        return;
      }

      toast.success("Message envoyé !", {
        description: data?.follow_up_request_id
          ? `ID de suivi : ${data.follow_up_request_id}`
          : "Nous vous répondrons dans les plus brefs délais.",
      });

      setErrors({});
      setFormData({
        client_name: "",
        client_phone: "",
        client_email: "",
        contact_type: "general-contact",
        order_request_id: "",
        message: "",
      });
    } catch {
      toast.error("Erreur", {
        description:
          "Une erreur réseau s'est produite. Vérifiez votre connexion.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Formulaire de contact</CardTitle>
        <CardDescription>
          Remplissez ce formulaire pour nous contacter. Nous vous répondrons
          rapidement.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Contact fields */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="client_name">Nom complet *</Label>
              <Input
                id="client_name"
                type="text"
                value={formData.client_name}
                onChange={(e) => {
                  handleInputChange("client_name", e.target.value);
                  if (errors.client_name)
                    setErrors((prev) => ({ ...prev, client_name: undefined }));
                }}
                className={
                  errors.client_name
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
                aria-invalid={!!errors.client_name}
                placeholder="Votre nom complet"
                required
              />
              {errors.client_name && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.client_name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="client_phone">Téléphone *</Label>
              <Input
                id="client_phone"
                type="tel"
                value={formData.client_phone}
                onChange={(e) => {
                  handleInputChange("client_phone", e.target.value);
                  if (errors.client_phone)
                    setErrors((prev) => ({ ...prev, client_phone: undefined }));
                }}
                className={
                  errors.client_phone
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
                aria-invalid={!!errors.client_phone}
                required
                placeholder="Votre numéro de téléphone"
              />
              {errors.client_phone && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.client_phone}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="client_email">Email *</Label>
              <Input
                id="client_email"
                type="email"
                value={formData.client_email}
                onChange={(e) => {
                  handleInputChange("client_email", e.target.value);
                  if (errors.client_email)
                    setErrors((prev) => ({ ...prev, client_email: undefined }));
                }}
                className={
                  errors.client_email
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
                aria-invalid={!!errors.client_email}
                required
                placeholder="votre.email@exemple.com"
              />
              {errors.client_email && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.client_email}
                </p>
              )}
            </div>
          </div>

          {/* Contact type */}
          <div className="space-y-3">
            <Label>Type de demande *</Label>
            <RadioGroup
              value={formData.contact_type}
              onValueChange={(value: ContactType) => {
                handleInputChange("contact_type", value);
                // Clear order ID error when switching away from existing-order
                if (value !== "existing-order" && errors.order_request_id) {
                  setErrors((prev) => ({
                    ...prev,
                    order_request_id: undefined,
                  }));
                }
              }}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="existing-order" id="existing-order" />
                <Label htmlFor="existing-order">J'ai déjà une commande</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="general-contact" id="general-contact" />
                <Label htmlFor="general-contact">
                  Je souhaite contacter l'entreprise
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Order ID (conditional) */}
          {formData.contact_type === "existing-order" && (
            <div>
              <Label htmlFor="order_request_id">Numéro de commande *</Label>
              <Input
                id="order_request_id"
                type="text"
                value={formData.order_request_id}
                onChange={(e) => {
                  handleInputChange("order_request_id", e.target.value);
                  if (errors.order_request_id)
                    setErrors((prev) => ({
                      ...prev,
                      order_request_id: undefined,
                    }));
                }}
                className={
                  errors.order_request_id
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
                aria-invalid={!!errors.order_request_id}
                required
                placeholder="Entrez votre numéro de commande"
              />
              {errors.order_request_id && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.order_request_id}
                </p>
              )}
            </div>
          )}

          {/* Message */}
          <div>
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => {
                handleInputChange("message", e.target.value);
                if (errors.message)
                  setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              className={
                errors.message
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
              aria-invalid={!!errors.message}
              required
              placeholder="Décrivez votre demande ou votre question..."
              rows={4}
            />
            {errors.message && (
              <p className="text-sm text-red-500 mt-1">{errors.message}</p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Envoi en cours..." : "Envoyer le message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
