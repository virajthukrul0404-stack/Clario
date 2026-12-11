/* StudentRow.tsx — A single student row card with expandable history and private note. */
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SketchCard } from "@/components/ui/SketchCard";
import { ProfileAvatar } from "@/components/ui/ProfileAvatar";
import { SketchButton } from "@/components/ui/SketchButton";

interface StudentSessionItem {
  id: string;
  dateLabel: string;
  status: string;
  notes?: string | null;
}

interface StudentRowProps {
  learnerId?: string;
  name: string;
  topic: string;
  totalSessions: number;
  lastSession: string;
  tilt?: number;
  sessions?: StudentSessionItem[];
}

export const StudentRow = ({
  learnerId,
  name,
  topic,
  totalSessions,
  lastSession,
  tilt = 0,
  sessions = [],
}: StudentRowProps) => {
  const storageKey = `clario-student-note:${learnerId || name}`;
  const [noteOpen, setNoteOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setNoteText(saved);
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [storageKey]);

  const handleSaveNote = () => {
    try {
      window.localStorage.setItem(storageKey, noteText);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div>
      <SketchCard tilt={tilt} className="p-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <ProfileAvatar seed={name} size={48} />
            <div>
              <h3 className="text-[17px] font-bold text-ink leading-tight">{name}</h3>
              <p className="font-hand text-[15px] text-ink-muted mt-0.5">{topic}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-[13px] text-ink-muted px-3 py-1 relative">
              {totalSessions} sessions
              <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
                <path d="M 3 5 L 97 3 L 98 97 L 2 95 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink/[0.12]" vectorEffect="non-scaling-stroke" />
              </svg>
            </span>
            <span className="text-[13px] text-ink/40 hidden sm:block">{lastSession}</span>
            <SketchButton
              variant="ghost"
              className="!text-[13px] !px-4 !py-1.5"
              onClick={() => {
                setHistoryOpen((v) => !v);
                setNoteOpen(false);
              }}
            >
              {historyOpen ? "Hide history" : "View history"}
            </SketchButton>
            <SketchButton
              variant="ghost"
              className="!text-[13px] !px-4 !py-1.5"
              onClick={() => {
                setNoteOpen((v) => !v);
                setHistoryOpen(false);
              }}
            >
              {noteOpen ? "Close" : "Add note"}
            </SketchButton>
          </div>
        </div>
      </SketchCard>

      <AnimatePresence>
        {historyOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" as const }}
            className="overflow-hidden"
          >
            <div className="ml-8 sm:ml-16 mr-4 p-4 mt-2 mb-4 rounded-xl border border-ink/10 bg-ink/[0.02] space-y-2">
              {sessions.length === 0 ? (
                <p className="text-[13px] text-ink-muted">No sessions recorded yet.</p>
              ) : (
                sessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4 text-[13px] border-b border-ink/[0.06] last:border-0 pb-2 last:pb-0">
                    <div>
                      <span className="font-medium text-ink">{s.dateLabel}</span>
                      {s.notes ? <p className="text-ink-muted text-[12px] mt-0.5">{s.notes}</p> : null}
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-ink-muted">{s.status}</span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {noteOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" as const }}
            className="overflow-hidden"
          >
            <div className="ml-8 sm:ml-16 mr-4 p-4 mt-2 mb-4 relative">
              <textarea
                className="w-full bg-transparent text-ink text-[14px] font-sans resize-none focus:outline-none placeholder:text-ink/30 h-20 p-3"
                placeholder={`Private note about ${name}...`}
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  setSavedNotice(false);
                }}
              />
              <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
                <path d="M 2 3 L 98 1 L 99 97 L 1 98 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink/[0.12]" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="flex items-center justify-end gap-3 mt-2">
                {savedNotice && <span className="text-[12px] text-emerald-700">Saved</span>}
                <SketchButton variant="ghost" className="!text-[13px] !px-4 !py-1.5" onClick={handleSaveNote}>
                  Save note
                </SketchButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
