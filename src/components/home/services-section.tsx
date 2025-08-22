import { Card } from "@/components/ui/card"
import Image from "next/image"
import { pickImageSrc } from "@/lib/utils"


type Service = {
  serviceId: string
  name: string
  description: string | null
  image: string[] | null
}

type Props = {
  services: Service[]
}

export default function ServicesSection({services}: Props) {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-gray-900">Nos Services</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Solutions complètes d'impression et d'emballage adaptées aux besoins de votre entreprise
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service) => {
            const src = pickImageSrc(service.image);
            return (
              <Card
                key={service.serviceId}
                className="group relative aspect-[3/4] cursor-pointer overflow-hidden
                          rounded-xl border-0 p-0 shadow-lg hover:shadow-xl"
              >
                {/* Image fills the card */}
                <Image
                  src={src}
                  alt={service.name}
                  fill
                  sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 100vw"
                  className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                />

                {/* Slide-up overlay */}
                <div className="absolute inset-x-0 bottom-0
                                bg-gradient-to-t from-stone-600/95 via-stone-500/85 to-transparent
                                p-6 translate-y-full group-hover:translate-y-0
                                transition-transform duration-500 ease-out">
                  <h3 className="text-xl font-semibold text-white mb-3">{service.name}</h3>
                  <p className="text-gray-200 text-sm leading-relaxed">{service.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  )
}
