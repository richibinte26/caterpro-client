import ContactForm from "@/components/forms/ContactForm";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-semibold text-primary">Contact us</h1>
      <p>Questions, or want to join as a catering partner? Send us a message.</p>
      <ContactForm />
    </main>
  );
}