import { AppShell } from "@/components/layout/AppShell";
import { JourneyHero } from "@/components/journey/JourneyHero";
import { JourneyProgress } from "@/components/journey/JourneyProgress";
import { JourneyMapPreview } from "@/components/journey/JourneyMapPreview";
import { NextAdventure } from "@/components/journey/NextAdventure";
import { RecentMemory } from "@/components/journey/RecentMemory";

export default function Home() {
  return (
    <AppShell>
      <main className="container mx-auto px-6 md:px-12 pb-32">
        <div className="flex flex-col">
          <div className="mb-10 md:mb-16">
            <JourneyHero />
          </div>
          <div className="mb-16 md:mb-24">
            <JourneyProgress />
          </div>
          <div className="mb-16 md:mb-24">
            <JourneyMapPreview />
          </div>
          <div className="mb-16 md:mb-24">
            <NextAdventure />
          </div>
          <div>
            <RecentMemory />
          </div>
        </div>
      </main>
    </AppShell>
  );
}
