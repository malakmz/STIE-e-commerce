import ContactForm from "@/components/forms/contact-form"

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Contactez-nous</h1>
        <ContactForm />
      </div>
    </main>
  )
}
