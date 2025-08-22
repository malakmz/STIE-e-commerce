"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"

type Partner = {
  partnerId: string
  name: string
  website?: string | null
  logoPath?: string | null
}

type Props = { partners: Partner[] }

type PartnerItem = {
  id: string
  name: string
  website?: string
  src: string            // 👈 always a string
}

const ITEMS_PER_VIEW = 4

export default function PartnersSection({ partners }: Props) {
  // Normalize once; make src a definite string
  const items: PartnerItem[] = useMemo(() => {
    return (partners ?? []).map((p) => ({
      id: p.partnerId,
      name: p.name,
      website: p.website ?? undefined,
      // coerce to string with fallback
      src: (p.logoPath ?? "").trim() || "/images/partners/placeholder.svg",
    }))
  }, [partners])

  // Chunk into slides of 4
  const slides: PartnerItem[][] = useMemo(() => {
    const out: PartnerItem[][] = []
    for (let i = 0; i < items.length; i += ITEMS_PER_VIEW) {
      out.push(items.slice(i, i + ITEMS_PER_VIEW))
    }
    return out.length ? out : [[]]
  }, [items])

  const [index, setIndex] = useState(0)
  useEffect(() => setIndex(0), [slides.length])

  useEffect(() => {
    if (slides.length <= 1) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 3000)
    return () => clearInterval(id)
  }, [slides.length])

  if (!items.length) return null

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-foreground">Nos partenaires</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Plébiscités par des entreprises leaders en Tunisie et au-delà.
          </p>
        </div>

        <div className="relative overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((group, s) => (
              <div key={s} className="w-full flex-shrink-0">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {group.map((p) => {
                    const card = (
                      <div
                        key={p.id}
                        className="flex items-center justify-center p-6 bg-card rounded-lg
                                   border border-border/50 hover:border-primary/20
                                   transition-colors duration-300 group"
                      >
                        <Image
                          src={p.src}              // 👈 definite string
                          alt={p.name}
                          width={160}
                          height={48}
                          className="h-12 w-auto object-contain opacity-60 group-hover:opacity-100
                                     transition-opacity duration-300 grayscale group-hover:grayscale-0"
                          priority={s === 0}
                        />
                      </div>
                    )

                    return p.website ? (
                      <Link
                        key={p.id}
                        href={p.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visiter ${p.name}`}
                      >
                        {card}
                      </Link>
                    ) : (
                      card
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center space-x-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Aller au groupe ${i + 1}`}
                className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                  i === index ? "bg-primary" : "bg-border"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
