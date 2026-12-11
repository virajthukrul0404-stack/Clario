import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchCard } from "@/components/ui/SketchCard";

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="w-full min-h-screen bg-warm-white pt-[120px] pb-24 px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-ink leading-tight">
              About <span className="font-hand">Clario</span>
            </h1>
            <p className="text-ink-muted text-lg mt-4 leading-relaxed">
              Clario connects learners directly with practicing experts for calm, focused 1-on-1 live sessions—no pre-recorded video libraries, no noisy feeds.
            </p>
          </div>

          <SketchCard className="p-8 space-y-4">
            <h2 className="text-xl font-bold text-ink">How Clario works</h2>
            <p className="text-ink-muted leading-relaxed">
              Browse verified teachers by topic, choose a session length and time slot that fits your schedule, and meet in a private live room with video, shared whiteboard, collaborative notes, and AI session summaries.
            </p>
          </SketchCard>

          <div className="flex flex-wrap gap-4 pt-2">
            <SketchButton variant="primary" href="/sign-up?role=LEARNER">
              Start learning
            </SketchButton>
            <SketchButton variant="ghost" href="/sign-up?role=TEACHER">
              Become a teacher
            </SketchButton>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
