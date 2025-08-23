import ContactForm from "@/components/forms/contact-form";
import { AnimatedHero } from "@/components/contact/_animated-hero";
import { AnimatedAside } from "@/components/contact/_animated-aside";

export default function Contact() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-10%] top-[-10%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute left-[-10%] bottom-[-10%] h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        <AnimatedHero />

        <div className="mt-10 grid gap-6 md:grid-cols-5">
          <AnimatedAside />
          <section className="md:col-span-3">
            <ContactForm />
          </section>
        </div>
      </div>
    </main>
  );
}
