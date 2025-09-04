"use client";

import { motion } from "framer-motion";

export function AnimatedHero() {
  return (
    <div className="relative">
      {/* Full-width emerald gradient header */}
      <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white py-10 -mt-20 pt-35">
        <div className="max-w-3xl mx-auto px-6">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-3xl md:text-4xl font-bold tracking-tight"
          >
            Contact
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="mt-2 text-emerald-50"
          >
            Une question, un suivi de commande ou une demande d&apos;information ?
            Écrivez-nous.
          </motion.p>
        </div>
      </div>
    </div>
  );
}
