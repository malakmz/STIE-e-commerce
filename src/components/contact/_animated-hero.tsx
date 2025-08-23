"use client";

import { motion } from "framer-motion";

export function AnimatedHero() {
  return (
    <>
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-3xl md:text-4xl font-bold text-center tracking-tight"
      >
        Contactez-nous
      </motion.h1>

      <p className="text-center text-muted-foreground mt-2 max-w-2xl mx-auto">
        Une question, un suivi de commande ou un projet en tête ? Remplissez le
        formulaire et notre équipe vous répondra rapidement.
      </p>
    </>
  );
}
