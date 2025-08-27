"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ShieldCheck, Leaf, Sparkles, Handshake } from "lucide-react"


export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const sectionsRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-fade-in-up")
          }
        })
      },
      { threshold: 0.1 },
    )

    sectionsRef.current.forEach((section) => {
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  const addToRefs = (el: HTMLDivElement | null) => {
    if (el && !sectionsRef.current.includes(el)) {
      sectionsRef.current.push(el)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-background flex items-center justify-center overflow-hidden -mt-12 pt-60 pb-60"
      >
        <div className="absolute inset-0 bg-[url('/images/home/about-us-hero.jpeg')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 animate-fade-in text-balance">
            L'Excellence en
            <span className="text-primary block mt-2">Emballage & Impression</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground animate-fade-in-up animation-delay-300 text-pretty">
            Où l'innovation rencontre la tradition, créant des solutions d'emballage qui protègent, présentent et
            inspirent.
          </p>
        </div>
      </section>

      {/* Company Overview */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div ref={addToRefs} className="grid md:grid-cols-2 gap-12 items-center opacity-0">
            <div>
              <Badge variant="secondary" className="mb-4">
                Notre Histoire
              </Badge>
              <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">
                Trois Décennies d'Innovation en Emballage
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed text-pretty">
                Depuis 1994, nous sommes à l'avant-garde de l'excellence en emballage et impression. Ce qui a commencé
                comme une petite entreprise familiale est devenu un partenaire de confiance pour les marques du monde
                entier, offrant des solutions qui combinent technologie de pointe et savoir-faire artisanal.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed text-pretty">
                Notre engagement envers la durabilité, la qualité et l'innovation guide tout ce que nous faisons. De la
                conception à la réalisation, nous nous assurons que chaque emballage raconte magnifiquement l'histoire
                de votre marque.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl overflow-hidden">
                <img
                  src="/images/home/our-story-blurb.jpeg"
                  alt="Notre équipe au travail"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
<section className="py-20 px-6 bg-muted/30">
  <div className="max-w-7xl mx-auto">
    <div ref={addToRefs} className="text-center mb-16 opacity-0">
      <Badge variant="secondary" className="mb-4">
        Nos Valeurs
      </Badge>
      <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">
        Fondés sur des Principes qui Comptent
      </h2>
      <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
        Chaque décision que nous prenons est guidée par nos valeurs fondamentales,
        garantissant que nous livrons non seulement des produits, mais des partenariats durables.
      </p>
    </div>

    
    <div ref={addToRefs} className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 opacity-0">
      {[
        {
          title: "Qualité d'Abord",
          description:
            "Des standards sans compromis dans chaque impression, chaque emballage, chaque livraison.",
          Icon: ShieldCheck,
        },
        {
          title: "Durabilité",
          description:
            "Matériaux et processus écologiques qui protègent l'avenir de notre planète.",
          Icon: Leaf,
        },
        {
          title: "Innovation",
          description:
            "La technologie de pointe rencontre des solutions créatives pour des défis uniques.",
          Icon: Sparkles,
        },
        {
          title: "Partenariat",
          description:
            "Construire des relations durables grâce à la confiance, la transparence et l'excellence.",
          Icon: Handshake,
        },
      ].map(({ title, description, Icon }, i) => (
        <Card
          key={i}
          className="group relative overflow-hidden rounded-2xl border border-border/60 bg-background/30 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
        >
          {/* subtle top gradient bar on hover */}
          <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <CardContent className="p-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl
                            bg-gradient-to-br from-emerald-500/10 to-emerald-600/10
                            ring-1 ring-emerald-500/25 text-emerald-700">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground text-pretty">{description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
</section>

      {/* Expertise */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div ref={addToRefs} className="text-center mb-16 opacity-0">
            <Badge variant="secondary" className="mb-4">
              Notre Expertise
            </Badge>
            <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">Services Spécialisés</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              Découvrez notre gamme complète de services d'emballage et d'impression, conçus pour répondre à tous vos
              besoins.
            </p>
          </div>

          <div ref={addToRefs} className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 opacity-0">
            {[
              {
                title: "Emballage Sur Mesure",
                description:
                  "Conception et fabrication d'emballages personnalisés qui reflètent parfaitement votre marque.",
              },
              {
                title: "Impression Numérique",
                description: "Technologie d'impression de pointe pour des résultats nets et des couleurs éclatantes.",
              },
              {
                title: "Solutions Écologiques",
                description: "Matériaux durables et processus respectueux de l'environnement pour un avenir plus vert.",
              },
            ].map((service, index) => (
              <Card
                key={index}
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-2 border-border/50"
              >
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-3">{service.title}</h3>
                  <p className="text-muted-foreground text-pretty">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div ref={addToRefs} className="text-center mb-16 opacity-0">
            <Badge variant="secondary" className="mb-4">
              Témoignages Clients
            </Badge>
            <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">Ce que Disent Nos Partenaires</h2>
          </div>

          <div ref={addToRefs} className="grid md:grid-cols-3 gap-8 opacity-0">
            {[
              {
                quote:
                  "Leur attention aux détails et leur engagement envers la durabilité s'alignent parfaitement avec les valeurs de notre marque. Chaque emballage est une œuvre d'art.",
                author: "Sarah Chen",
                company: "EcoLux Cosmétiques",
              },
              {
                quote:
                  "De la conception à la livraison, ils ont dépassé nos attentes. La qualité de leur impression est tout simplement inégalée dans l'industrie.",
                author: "Marcus Rodriguez",
                company: "Artisan Foods Co.",
              },
              {
                quote:
                  "Travailler avec eux, c'est comme avoir une extension de notre propre équipe. Ils comprennent notre vision et la concrétisent magnifiquement.",
                author: "Emily Watson",
                company: "Boutique Brands",
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-border/50"
              >
                <CardContent className="p-8">
                  <p className="text-lg text-muted-foreground mb-6 italic text-pretty">« {testimonial.quote} »</p>
                  <div className="border-t border-border pt-4">
                    <p className="font-semibold text-foreground">{testimonial.author}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.company}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div ref={addToRefs} className="opacity-0">
            <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">
              Prêt à Créer Quelque Chose d'Extraordinaire ?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 text-pretty">
              Discutons de la façon dont nous pouvons donner vie à votre vision d'emballage avec notre expertise et
              notre passion pour l'excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 py-6">
                <Link href="/order">Démarrer Votre Projet</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
