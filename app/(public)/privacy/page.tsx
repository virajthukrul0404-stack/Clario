import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SketchCard } from "@/components/ui/SketchCard";

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="w-full min-h-screen bg-warm-white pt-[120px] pb-24 px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-ink leading-tight">
            Privacy <span className="font-hand">policy</span>
          </h1>
          <p className="text-ink-muted text-base leading-relaxed">
            Clario collects only the account, booking, and session information needed to schedule and run your live sessions.
          </p>
          <SketchCard className="p-8 space-y-4 text-ink-muted text-[15px] leading-relaxed">
            <p>
              Authentication is managed through Clerk. Session rooms, chat messages, and booking records are accessible only to the teacher and learner participating in that booking.
            </p>
            <p>
              Live audio and video streams are transmitted directly between participants via WebRTC. You can update your profile or contact us at any time for account questions.
            </p>
          </SketchCard>
        </div>
      </main>
      <Footer />
    </>
  );
}
