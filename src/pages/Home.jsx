import Hero from "../Components/Home/Hero";
import Subjects from "../Components/Home/Subjects";
import Features from "../Components/Home/Features";
import HowItWorks from "../Components/Home/HowItWorks";
import Faq from "../Components/Home/Faq";
import HomeCTA from "../Components/Home/HomeCTA";

export default function Home() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Popular Subjects */}
      <Subjects />

      {/* 3. Platform Features & Why TutorHub */}
      <Features />

      {/* 4. 3-Step Learning Process */}
      <HowItWorks />

      {/* 5. Frequently Asked Questions */}
      <Faq />

      {/* 6. Call to Action */}
      <HomeCTA />
    </main>
  );
}
