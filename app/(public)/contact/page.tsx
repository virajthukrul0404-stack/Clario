import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchCard } from "@/components/ui/SketchCard";

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="w-full min-h-screen bg-warm-white pt-[120px] pb-24 px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-ink leading-tight">
            Get in <span className="font-hand">touch</span>
          </h1>
          <p className="text-ink-muted text-base leading-relaxed">
            Questions about booking a session, teaching on Clario, or your account? Reach out anytime.
          </p>
          <SketchCard className="p-8 space-y-4">
            <p className="text-ink font-medium">Support email</p>
            <a
              href="mailto:support@clario.app"
              className="inline-block text-ink underline underline-offset-4 hover:text-ink-muted transition-colors"
            >
              support@clario.app
            </a>
            <div className="pt-4">
              <SketchButton variant="primary" href="/sign-up">
                Get started on Clario
              </SketchButton>
            </div>
          </SketchCard>
        </div>
      </main>
      <Footer />
    </>
  );
}
