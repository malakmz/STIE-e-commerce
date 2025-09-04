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
      <Card className="h-full border-emerald-200/60 shadow-sm">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-emerald-700">Coordonnées</h2>
            <p className="text-sm text-emerald-800/70">
              Vous préférez un contact direct ? Voici nos informations.
            </p>
          </div>

          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Mail className="h-5 w-5 mt-0.5 text-emerald-700/90" />
              <div>
                <p className="font-medium text-emerald-900">Email</p>
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="mailto:contact.stie@gmail.com"
                >
                  contact.stie@gmail.com
                </a>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Phone className="h-5 w-5 mt-0.5 text-emerald-700/90" />
              <div>
                <p className="font-medium text-emerald-900">Téléphone</p>
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="tel:+21697385860"
                >
                  +216 97 385 860
                </a>
                <br/>
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="tel:+21622074073"
                >
                  +216 22 074 073
                </a>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-0.5 text-emerald-700/90" />
              <div>
                <p className="font-medium text-emerald-900">Adresse</p>
                <p className="text-zinc-600">
                  51, Rue Eddabegh 2063 <br/> La Soukra -Tunisie
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Clock className="h-5 w-5 mt-0.5 text-emerald-700/90" />
              <div>
                <p className="font-medium text-emerald-900">Horaires</p>
                <p className="text-zinc-600">Lun–Ven: <br/> 9:00–17:00</p>
              </div>
            </li>
          </ul>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs text-emerald-800/80">
            Astuce : pour un suivi de commande plus rapide, préparez votre numéro de commande.
          </div>
        </CardContent>
      </Card>
    </motion.aside>
  );
}
