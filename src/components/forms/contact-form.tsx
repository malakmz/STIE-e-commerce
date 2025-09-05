// components/forms/contact-form.tsx
"use client";

import type React from "react";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { User, Phone, Mail, Hash, MessageSquare } from "lucide-react";
/* ────────────────────────────────────────────────────────── */
/* Types                                                     */
/* ────────────────────────────────────────────────────────── */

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

/* ────────────────────────────────────────────────────────── */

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
  const [messageCount, setMessageCount] = useState(0);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Pretty phone presentation (keeps inner value digits-only on submit)
  const phonePretty = useMemo(() => {
    const digits = formData.client_phone.replace(/\D/g, "").slice(0, 12);
    return digits.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  }, [formData.client_phone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Client-side validation
    const newErrors: Errors = {};

    if (!formData.client_name.trim()) {
      newErrors.client_name = "Merci de saisir votre nom complet.";
    }

    const phoneDigits = formData.client_phone.replace(/\D/g, "");
    if (phoneDigits.length < 8) {
      newErrors.client_phone = "Entrez un numéro valide (min. 8 chiffres).";
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.client_email.trim())) {
      newErrors.client_email = "Merci de saisir une adresse email valide.";
    }

    if (formData.contact_type === "existing-order" && !formData.order_request_id?.trim()) {
      newErrors.order_request_id = "Vous devez fournir votre numéro de commande.";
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
          client_phone: phoneDigits,
          client_email: formData.client_email.trim(),
          order_request_id: formData.order_request_id?.trim() || undefined,
          message: formData.message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error("Erreur", {
          description: data?.error ?? "Une erreur s'est produite lors de l'envoi du message.",
        });
        return;
      }

      toast.success("Message envoyé !", {
        description: data?.follow_up_request_id
          ? `ID de suivi : ${data.follow_up_request_id}`
          : "Nous vous répondrons dans les plus brefs délais.",
      });

      setErrors({});
      setMessageCount(0);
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
        description: "Une erreur réseau s'est produite. Vérifiez votre connexion.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ────────────────────────────────────────────────────────── */

  return (
    <Card className="shadow-sm border-emerald-200/60">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-emerald-700">
          <span>Formulaire de contact</span>
        </CardTitle>
        <CardDescription className="text-emerald-800/70">
          Remplissez ce formulaire pour nous contacter. Nous vous répondrons rapidement.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Contact fields */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="client_name" className="text-emerald-900">
                Nom complet *
              </Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/90" />
                <Input
                  id="client_name"
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => {
                    handleInputChange("client_name", e.target.value);
                    if (errors.client_name) setErrors((p) => ({ ...p, client_name: undefined }));
                  }}
                  className={
                    "pl-9 " +
                    (errors.client_name
                      ? "border-red-500 focus-visible:ring-red-500"
                      : "focus-visible:ring-emerald-500")
                  }
                  aria-invalid={!!errors.client_name}
                  placeholder="Votre nom complet"
                  required
                />
              </div>
              {errors.client_name && (
                <p className="text-sm text-red-600">{errors.client_name}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="client_phone" className="text-emerald-900">
                Téléphone *
              </Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/90" />
                <Input
                  id="client_phone"
                  type="tel"
                  inputMode="tel"
                  value={phonePretty}
                  onChange={(e) => {
                    handleInputChange("client_phone", e.target.value);
                    if (errors.client_phone) setErrors((p) => ({ ...p, client_phone: undefined }));
                  }}
                  className={
                    "pl-9 " +
                    (errors.client_phone
                      ? "border-red-500 focus-visible:ring-red-500"
                      : "focus-visible:ring-emerald-500")
                  }
                  aria-invalid={!!errors.client_phone}
                  required
                  placeholder="Ex. +216 12 345 678"
                />
              </div>
              {errors.client_phone && (
                <p className="text-sm text-red-600">{errors.client_phone}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="client_email" className="text-emerald-900">
                Email *
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/90" />
                <Input
                  id="client_email"
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => {
                    handleInputChange("client_email", e.target.value);
                    if (errors.client_email) setErrors((p) => ({ ...p, client_email: undefined }));
                  }}
                  className={
                    "pl-9 " +
                    (errors.client_email
                      ? "border-red-500 focus-visible:ring-red-500"
                      : "focus-visible:ring-emerald-500")
                  }
                  aria-invalid={!!errors.client_email}
                  required
                  placeholder="votre.email@exemple.com"
                />
              </div>
              {errors.client_email && (
                <p className="text-sm text-red-600">{errors.client_email}</p>
              )}
            </div>
          </div>

          {/* Contact type */}
          <div className="space-y-3">
            <Label className="text-emerald-900">Type de demande *</Label>
            <RadioGroup
              value={formData.contact_type}
              onValueChange={(value: ContactType) => {
                handleInputChange("contact_type", value);
                if (value !== "existing-order" && errors.order_request_id) {
                  setErrors((prev) => ({ ...prev, order_request_id: undefined }));
                }
              }}
              className="grid gap-2 md:grid-cols-2"
            >
              <label
                htmlFor="existing-order"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-emerald-200 p-3 hover:bg-emerald-50"
              >
                <RadioGroupItem value="existing-order" id="existing-order" />
                <div>
                  <p className="font-medium text-emerald-900">J&apos;ai déjà une commande</p>
                  <p className="text-xs text-emerald-800/70">Suivi, modification, SAV…</p>
                </div>
              </label>

              <label
                htmlFor="general-contact"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-emerald-200 p-3 hover:bg-emerald-50"
              >
                <RadioGroupItem value="general-contact" id="general-contact" />
                <div>
                  <p className="font-medium text-emerald-900">Je souhaite contacter l&apos;entreprise</p>
                  <p className="text-xs text-emerald-800/70">Question générale, devis…</p>
                </div>
              </label>
            </RadioGroup>
          </div>

          {/* Order ref (conditional) */}
          {formData.contact_type === "existing-order" && (
            <div className="space-y-2">
              <Label htmlFor="order_request_id" className="text-emerald-900">
                Numéro de commande *
              </Label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/90" />
                <Input
                  id="order_request_id"
                  type="text"
                  value={formData.order_request_id}
                  onChange={(e) => {
                    handleInputChange("order_request_id", e.target.value);
                    if (errors.order_request_id) {
                      setErrors((prev) => ({ ...prev, order_request_id: undefined }));
                    }
                  }}
                  className={
                    "pl-9 " +
                    (errors.order_request_id
                      ? "border-red-500 focus-visible:ring-red-500"
                      : "focus-visible:ring-emerald-500")
                  }
                  aria-invalid={!!errors.order_request_id}
                  required
                  placeholder="Ex. CMD-ABC123"
                />
              </div>
              {errors.order_request_id && (
                <p className="text-sm text-red-600">{errors.order_request_id}</p>
              )}
            </div>
          )}

          {/* Message */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="message" className="text-emerald-900">
                Message *
              </Label>
              <span className="text-xs text-emerald-800/70">{messageCount}/1000</span>
            </div>
            <div className="relative">
              <MessageSquare className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-emerald-700/90" />
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 1000);
                  setMessageCount(val.length);
                  handleInputChange("message", val);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                className={
                  "pl-9 " +
                  (errors.message
                    ? "border-red-500 focus-visible:ring-red-500"
                    : "focus-visible:ring-emerald-500")
                }
                aria-invalid={!!errors.message}
                required
                placeholder="Décrivez votre demande ou votre question..."
                rows={5}
              />
            </div>
            {errors.message && <p className="text-sm text-red-600">{errors.message}</p>}
            <p className="text-xs text-emerald-800/70">
              En envoyant ce formulaire, vous acceptez que nous utilisions vos informations pour répondre à votre
              demande. Aucune donnée n&apos;est partagée avec des tiers.
            </p>
          </div>

          <motion.div whileTap={{ scale: 0.98 }}>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isSubmitting ? "Envoi en cours..." : "Envoyer le message"}
            </Button>
          </motion.div>
        </form>
      </CardContent>
    </Card>
  );
}
