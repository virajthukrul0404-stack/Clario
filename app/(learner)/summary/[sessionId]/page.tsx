/* Post-session summary — backed by real Prisma session summary and action items. */
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ProfileAvatar } from "@/components/ui/ProfileAvatar";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchCard } from "@/components/ui/SketchCard";
import { SketchDivider } from "@/components/ui/SketchDivider";
import { trpc } from "@/lib/trpc/client";

function ActionItemRow({
  id,
  task,
  initialCompleted,
  onToggleComplete,
}: {
  id: string;
  task: string;
  initialCompleted: boolean;
  onToggleComplete: (id: string) => Promise<void>;
}) {
  const [checked, setChecked] = useState(initialCompleted);
  const [pending, setPending] = useState(false);

  const handleToggle = async () => {
    if (checked || pending) return;
    setPending(true);
    setChecked(true);
    try {
      await onToggleComplete(id);
    } catch {
      setChecked(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex gap-3 items-start py-2">
      <button type="button" onClick={() => void handleToggle()} disabled={checked || pending} className="mt-0.5 flex-shrink-0">
        <svg viewBox="0 0 20 20" className="w-4 h-4 text-ink">
          <rect x="1" y="1" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {checked && (
            <motion.path
              d="M 5 10 L 8 14 L 15 5"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </svg>
      </button>
      <span className={`text-[15px] leading-relaxed transition-all duration-200 ${checked ? "line-through text-ink-faint" : "text-ink"}`}>
        {task}
      </span>
    </div>
  );
}

export default function SummaryPage({ params }: { params: { sessionId: string } }) {
  const summaryQ = trpc.sessions.getSummary.useQuery({ sessionId: params.sessionId });
  const markCompleteM = trpc.actionItems.markComplete.useMutation();

  const fadeUp = {
    initial: { y: 20, opacity: 0 },
    whileInView: { y: 0, opacity: 1 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, ease: "easeOut" as const },
  };

  if (summaryQ.isLoading) {
    return (
      <div className="w-full max-w-[760px] mx-auto px-6 py-12 text-ink-muted">
        Loading session summary...
      </div>
    );
  }

  if (summaryQ.error || !summaryQ.data) {
    return (
      <div className="w-full max-w-[760px] mx-auto px-6 py-12 space-y-4">
        <p className="text-ink-muted">{summaryQ.error?.message || "Session summary not found."}</p>
        <SketchButton variant="ghost" href="/dashboard">
          Back to dashboard
        </SketchButton>
      </div>
    );
  }

  const session = summaryQ.data;
  const teacherName =
    `${session.booking.teacher.user.firstName} ${session.booking.teacher.user.lastName}`.trim() || "Teacher";
  const startDate = new Date(session.booking.startTime);
  const endDate = new Date(session.booking.endTime);
  const durationMin = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / 60000));
  const dateLabel = startDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const notes = session.summary?.aiGeneratedNotes?.trim() || "";
  const actionItems = session.summary?.actionItems ?? [];

  return (
    <div className="w-full max-w-[760px] mx-auto px-6 py-12 pb-24">
      <motion.div {...fadeUp}>
        <h1 className="text-[40px] font-bold text-ink leading-tight">
          Session{" "}
          <span className="font-hand inline-block" style={{ transform: "rotate(-1.5deg)" }}>
            complete
          </span>
        </h1>

        <div className="flex items-center gap-3 mt-5">
          <ProfileAvatar seed={teacherName} imageUrl={session.booking.teacher.user.imageUrl} size={32} />
          <span className="text-[15px] font-bold text-ink">{teacherName}</span>
          <span className="text-[14px] text-ink-muted">· {dateLabel}</span>
          <span className="text-[12px] text-ink-muted px-2 py-0.5 relative">
            {durationMin} min
            <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 60 24">
              <path d="M 3 3 C 15 1, 45 2, 57 4 C 58 8, 58 16, 56 21 C 45 23, 15 22, 3 20 C 2 16, 2 8, 3 3" fill="none" stroke="currentColor" strokeWidth="0.8" className="text-ink/[0.1]" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
        </div>
      </motion.div>

      <SketchDivider className="my-10" />

      <motion.section {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
        <h2 className="text-[18px] font-bold text-ink mb-6">Session notes</h2>
        <SketchCard className="p-6 bg-ink/[0.02]">
          <p className="text-[15px] text-ink leading-relaxed whitespace-pre-wrap">
            {notes || "No AI summary was generated for this session yet."}
          </p>
        </SketchCard>
      </motion.section>

      <SketchDivider className="my-10" />

      <motion.section {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.2 }}>
        <h2 className="text-[18px] font-bold text-ink mb-6">Your action items</h2>
        {actionItems.length === 0 ? (
          <p className="text-[14px] text-ink-muted">No action items recorded for this session.</p>
        ) : (
          <div className="flex flex-col">
            {actionItems.map((a) => (
              <ActionItemRow
                key={a.id}
                id={a.id}
                task={a.task}
                initialCompleted={a.isCompleted}
                onToggleComplete={async (id) => {
                  await markCompleteM.mutateAsync({ id });
                }}
              />
            ))}
          </div>
        )}
      </motion.section>

      <div className="flex gap-4 justify-center mt-16">
        <SketchButton
          variant="primary"
          href={`/summary/${params.sessionId}/feedback`}
          className="!text-[14px] !px-8 !py-2.5"
        >
          {session.booking.feedback ? "Update feedback" : "Leave feedback"}
        </SketchButton>
        <SketchButton variant="ghost" href="/dashboard" className="!text-[14px] !px-8 !py-2.5">
          Back to dashboard
        </SketchButton>
      </div>
    </div>
  );
}
