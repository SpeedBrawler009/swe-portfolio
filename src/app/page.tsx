import { AmbientBackground } from "@/components/AmbientBackground";
import { GhostProvider } from "@/components/GhostContext";
import { SynthwaveAudioProvider } from "@/components/SynthwaveAudioContext";
import { Navbar } from "@/components/Navbar";
import { LeftScrollCompanion } from "@/components/LeftScrollCompanion";
import { SectionRail } from "@/components/SectionRail";
import { SectionDivider } from "@/components/SectionDivider";
import { HeroSection } from "@/components/HeroSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { EducationSection } from "@/components/EducationSection";
import { AchievementsSection } from "@/components/AchievementsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <SynthwaveAudioProvider>
      <GhostProvider>
        <div className="relative min-h-screen flex flex-col">
        <AmbientBackground />
        <Navbar />
        <LeftScrollCompanion />
        <SectionRail />
      <main className="relative z-10 flex-1">
        <HeroSection />
        <SectionDivider label="01 // Work" />
        <div className="bg-white/[0.022] border-y border-white/[0.06]">
          <ProjectsSection />
        </div>
        <SectionDivider label="02 // Toolkit" />
        <SkillsSection />
        <SectionDivider label="03 // Experience" />
        <div className="bg-white/[0.018] border-y border-white/[0.06]">
          <ExperienceSection />
        </div>
        <SectionDivider label="04 // Education" />
        <EducationSection />
        <SectionDivider label="05 // Impact" />
        <div className="bg-white/[0.022] border-y border-white/[0.06]">
          <AchievementsSection />
        </div>
        <SectionDivider label="06 // Connect" />
        <ContactSection />
      </main>
        <div className="relative z-10">
          <Footer />
        </div>
        </div>
      </GhostProvider>
    </SynthwaveAudioProvider>
  );
}
