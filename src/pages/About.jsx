import AboutHero from "../Components/About/AboutHero";
import MissionVision from "../Components/About/MissionVision";
import WhyChooseUs from "../Components/About/WhyChooseUs";
import AboutCTA from "../Components/About/AboutCTA";

export default function About() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      {/* 1. About Hero */}
      <AboutHero />

      {/* 2. Mission and Vision */}
      <MissionVision />

      {/* 3. Why Choose TutorHub */}
      <WhyChooseUs />

      {/* 4. Call to Action */}
      <AboutCTA />
    </main>
  );
}
