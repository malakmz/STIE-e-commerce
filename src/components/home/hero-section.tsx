import { Button } from "@/components/ui/button"
import Link from "next/link"


export default function HeroSection() {
return (
<section className="relative min-h-screen flex items-center justify-center ">
{/* Conteneur d'arrière-plan avec bords arrondis */}
<div className="absolute inset-0 top-0 bg-stone-200 rounded-3xl mx-4 shadow-sm transform -translate-y-8 mb-15 " />


<div className="relative z-10 max-w-7xl mx-auto px-6 py-16 pt-10">
<div className="grid lg:grid-cols-2 gap-12 items-center">
{/* Contenu gauche */}
<div className="space-y-8">
<div className="space-y-4">
<p className="text-primary font-medium tracking-wide uppercase text-sm">
Impression & Emballage professionnels
</p>
<h1 className="text-5xl lg:text-6xl font-bold text-foreground leading-tight">
Des solutions de qualité, <span className="text-primary">livrées</span>
</h1>
<p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
De l'emballage sur mesure à l'impression commerciale, nous donnons vie à votre vision avec la précision,
la qualité et la fiabilité que votre entreprise mérite.
</p>
</div>


<div className="flex flex-col sm:flex-row gap-4">
<Button asChild size="lg" className="rounded-full px-8">
<Link href="/order">Obtenir un devis</Link>
</Button>
<Button asChild variant="outline" size="lg" className="rounded-full px-8 bg-neutral-50/60 hover:bg-muted hover:text-emerald-600 focus:bg-muted focus:text-emerald-600">
<Link href="/about-us">En savoir plus</Link>
</Button>
</div>
</div>


{/* Contenu droit – espace réservé vidéo */}
<div className="relative lg:justify-self-end">
    <div className="relative w-full max-w-lg mx-auto">
        <div className="h-85 rounded-2xl overflow-hidden shadow-xl">
        <video className="w-full h-full object-cover" autoPlay muted loop playsInline>
            <source src="/images/home/Box.webm" type="video/webm" />
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20">
            <div className="text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                </svg>
                </div>
            </div>
            </div>
        </video>
        </div>
    </div>


{/* Éléments décoratifs */}
<div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-xl" />
<div className="absolute -bottom-4 -left-4 w-32 h-32 bg-secondary/10 rounded-full blur-xl" />
</div>
</div>
</div>
</section>
)
}