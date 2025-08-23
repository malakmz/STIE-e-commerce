"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export function AnimatedAside() {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35 }}
      className="md:col-span-2"
    >
      <Card className="h-full">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Coordonnées</h2>
            <p className="text-sm text-muted-foreground">
              Vous préférez un contact direct ? Voici nos informations.
            </p>
          </div>

          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Mail className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-medium">Email</p>
                <a
                  className="text-muted-foreground hover:underline"
                  href="mailto:contact@votre-domaine.com"
                >
                  contact@votre-domaine.com
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-medium">Téléphone</p>
                <a
                  className="text-muted-foreground hover:underline"
                  href="tel:+21600000000"
                >
                  +216 00 000 000
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-medium">Adresse</p>
                <p className="text-muted-foreground">
                  Votre rue, 1000 Tunis, Tunisie
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-medium">Horaires</p>
                <p className="text-muted-foreground">Lun–Ven: 9:00–18:00</p>
              </div>
            </li>
          </ul>

          <div className="rounded-xl border bg-muted/40 p-4 text-xs text-muted-foreground">
            Astuce : pour un suivi de commande plus rapide, préparez votre
            numéro de commande.
          </div>
        </CardContent>
      </Card>
    </motion.aside>
  );
}
