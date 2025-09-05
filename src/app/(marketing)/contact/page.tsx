// app/contact/page.tsx
import ContactForm from "@/components/forms/contact-form";
import { AnimatedHero } from "@/components/contact/_animated-hero";
import { AnimatedAside } from "@/components/contact/_animated-aside";

export default function Contact() {
  return (
    // allow the hero to slide under the navbar
    <main className="relative min-h-screen overflow-visible bg-gradient-to-br from-background via-background to-muted/40">
      {/* soft background blobs, kept below hero & content */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute right-[-10%] top-[-10%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute left-[-10%] bottom-[-10%] h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      {/* full-bleed hero that slides behind the navbar */}
      <AnimatedHero />

      {/* page content */}
      <div className="container mx-auto max-w-7xl px-4 pb-16">
        <div className="mt-6 grid gap-6 md:grid-cols-5">
          <AnimatedAside />
          <section className="md:col-span-3">
            <ContactForm />
          </section>
        </div>
      </div>
    </main>
  );
}
