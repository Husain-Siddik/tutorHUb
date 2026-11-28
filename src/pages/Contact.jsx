import ContactHero from "../Components/Contact/ContactHero";
import ContactInfo from "../Components/Contact/ContactInfo";
import ContactCTA from "../Components/Contact/ContactCTA";

export default function Contact() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      {/* 1. Contact Hero */}
      <ContactHero />

      {/* 2. Contact Details & Inquiry Form */}
      <ContactInfo />

      {/* 3. Bottom Call to Action */}
      <ContactCTA />
    </main>
  );
}
