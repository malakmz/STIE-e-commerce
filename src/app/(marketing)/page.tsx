import HeroSection from "@/components/home/hero-section"
import ServicesSection from "@/components/home/services-section"
import CompanySection from "@/components/home/company-section"
import PartnersSection from "@/components/home/partners-section"
import {getServices} from "@/lib/services"
import { getPartners } from "@/lib/partners"

export default async function HomePage() {
  const services = await getServices()
  const partners = await getPartners()
  return (
    <div className="relative">
      <HeroSection />
      <ServicesSection services={services}/>
      <CompanySection />
      <PartnersSection partners={partners} />
    </div>
  )
}
