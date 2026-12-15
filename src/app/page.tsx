import Particles from "@/components/Particles";
import FeatureHighlights from "@/components/FeatureHighlights";
import HeroSection from "@/components/HeroSection";
import { getAuthSession } from "@/lib/nextauth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getAuthSession();
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div
      className="relative isolate min-h-screen overflow-hidden bg-[image:var(--app-scene-background)] px-4 pb-16 pt-16 sm:px-6"
    >
      <div className="pointer-events-none absolute inset-0 z-0 opacity-15 dark:opacity-70" aria-hidden="true">
        <Particles
          particleCount={360}
          particleSpread={12}
          speed={0.08}
          particleColors={["#94a3b8", "#e2e8f0"]}
          particleBaseSize={100}
          sizeRandomness={0.8}
          moveParticlesOnHover
          particleHoverFactor={0.6}
          glow={0.7}
          twinkle={0.35}
          drift="up"
          driftSpeed={0.35}
          clickBurst={false}
          opacity={0.75}
          pixelRatio={undefined}
          style={undefined}
          className="h-full w-full"
        />
      </div>
      <main className="relative z-10 mx-auto w-full max-w-5xl">
        <HeroSection />
        <FeatureHighlights />
      </main>
    </div>
  );
}