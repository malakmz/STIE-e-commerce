import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"

export default function CompanySection() {
  return (
    <section className="py-24 bg-gray-50">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            {/* Un peu plus court que 3/4 : 4/5. Essayez md:aspect-[5/6] si vous voulez encore un poil plus court. */}
            <div className="aspect-[5/6] rounded-2xl overflow-hidden shadow-xl">
              <Image
                src="/images/home/blurb-img.jpg"
                alt="Atelier d'impression de la STIE"
                width={600}      // cohérent avec 4/5 (600x750)
                height={750}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            {/* Éléments décoratifs */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-primary/10 -z-10" />
            <div className="absolute -top-6 -left-6 w-16 h-16 rounded-full bg-accent/10 -z-10" />
          </div>

          <div className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <h2 className="text-4xl font-bold text-gray-900">À propos de la STIE</h2>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Depuis 2008, la Société Tunisienne d’Impression & d’Emballage est le partenaire de confiance en
                  Tunisie pour des solutions d’impression et d’emballage haut de gamme.
                </p>
              </div>

              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  Nous allions le savoir-faire traditionnel aux technologies de pointe pour offrir des résultats
                  d’exception aux entreprises d’Afrique du Nord et au-delà. Notre site de production, à la pointe,
                  regroupe les dernières machines d’impression, et notre équipe expérimentée veille au respect des
                  plus hauts standards de qualité pour chaque projet.
                </p>
                <p>
                  De la carte de visite aux campagnes d’emballage à grande échelle, nous donnons vie à votre marque avec
                  précision, créativité et un souci du détail inégalé.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="text-3xl font-bold text-primary mb-2">ISO 9001</div>
                <div className="text-gray-600">Qualité certifiée</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <div className="text-gray-600">Support client</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="rounded-full px-8">
                <Link href="/about-us">En savoir plus sur nous</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8 bg-transparent">
                <Link href="/contact">Nous contacter</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
