/* Teacher Settings — profile, schedule defaults, pricing, and account actions backed by Clerk + Prisma. */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion, AnimatePresence } from "framer-motion";
import { SketchCard } from "@/components/ui/SketchCard";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchDivider } from "@/components/ui/SketchDivider";
import { trpc } from "@/lib/trpc/client";
import {
  DEFAULT_ADVANCE_BOOKING_DAYS,
  DEFAULT_BUFFER_MINUTES,
  DEFAULT_CANCELLATION_NOTICE_HOURS,
  labelForAdvanceBookingDays,
  labelForBufferMinutes,
  labelForCancellationNoticeHours,
  normalizeSessionDurations,
} from "@/lib/teacher-schedule";

const DURATIONS = ["30 min", "45 min", "60 min", "90 min"];
const BUFFER_OPTIONS = ["No buffer", "15 min", "30 min"];
const BOOKING_OPTIONS = ["Up to 1 week", "Up to 2 weeks", "Up to 1 month"];
const CANCEL_OPTIONS = ["24 hours notice", "48 hours notice", "72 hours notice"];
const PAYOUT_OPTIONS = ["Weekly", "Bi-weekly", "Monthly"];

function PillSelect({ options, selected, onToggle, multi = false }: {
  options: string[];
  selected: string | string[];
  onToggle: (v: string) => void;
  multi?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isActive = multi
          ? (selected as string[]).includes(opt)
          : selected === opt;
        return (
          <button
            type="button"
            key={opt}
            onClick={() => onToggle(opt)}
            className={`relative px-4 py-2 text-[13px] font-medium transition-colors ${
              isActive ? "bg-ink text-warm-white" : "text-ink hover:bg-ink/[0.04]"
            }`}
          >
            {opt}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
              <path d="M 3 5 L 97 3 L 98 97 L 2 95 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={isActive ? "text-warm-white/30" : "text-ink/[0.12]"} vectorEffect="non-scaling-stroke" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

function SketchInput({ value, onChange, placeholder, type = "text", className = "" }: {
  value: string; onChange: (v: string) => void; placeholder: string; type?: string; className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-ink text-[15px] font-sans py-3 px-4 focus:outline-none placeholder:text-ink/30"
      />
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M 2 3 L 98 1 L 99 97 L 1 98 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink/[0.12]" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function SketchTextarea({ value, onChange, placeholder, height = "120px", maxLength }: {
  value: string; onChange: (v: string) => void; placeholder: string; height?: string; maxLength?: number;
}) {
  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full bg-transparent text-ink text-[15px] font-sans resize-none focus:outline-none placeholder:text-ink/30 p-4"
        style={{ height }}
      />
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M 2 3 L 98 1 L 99 97 L 1 98 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink/[0.12]" vectorEffect="non-scaling-stroke" />
      </svg>
      {maxLength && (
        <span className="absolute bottom-2 right-3 text-[12px] text-ink/30">{value.length} / {maxLength}</span>
      )}
    </div>
  );
}

export default function TeacherSettingsPage() {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  const meQ = trpc.users.getCurrentUser.useQuery();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dirty, setDirty] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [hourlyRateInput, setHourlyRateInput] = useState("0");
  const [activeDurations, setActiveDurations] = useState<string[]>(["45 min", "60 min"]);
  const [buffer, setBuffer] = useState("15 min");
  const [bookingWindow, setBookingWindow] = useState("Up to 2 weeks");
  const [cancelPolicy, setCancelPolicy] = useState("24 hours notice");
  const [freeIntro, setFreeIntro] = useState(false);
  const [payoutSchedule, setPayoutSchedule] = useState("Weekly");
  const [pauseProfile, setPauseProfile] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const syncFromUser = () => {
    const me = meQ.data;
    if (!me) return;
    setFirstName(me.firstName ?? "");
    setLastName(me.lastName ?? "");
    const tp = me.teacherProfile;
    if (tp) {
      setBio(tp.bio ?? "");
      setHourlyRateInput(String(Number(tp.hourlyRate) || 0));
      setActiveDurations(normalizeSessionDurations(tp.sessionDurations).map((d) => `${d} min`));
      setBuffer(labelForBufferMinutes(tp.bufferMinutes ?? DEFAULT_BUFFER_MINUTES));
      setBookingWindow(labelForAdvanceBookingDays(tp.advanceBookingDays ?? DEFAULT_ADVANCE_BOOKING_DAYS));
      setCancelPolicy(labelForCancellationNoticeHours(tp.cancellationNoticeHours ?? DEFAULT_CANCELLATION_NOTICE_HOURS));
      setPauseProfile(!tp.isAccepting);
    }
    setDirty(false);
  };

  useEffect(() => {
    if (meQ.data && !dirty) {
      const me = meQ.data;
      setFirstName(me.firstName ?? "");
      setLastName(me.lastName ?? "");
      const tp = me.teacherProfile;
      if (tp) {
        setBio(tp.bio ?? "");
        setHourlyRateInput(String(Number(tp.hourlyRate) || 0));
        setActiveDurations(normalizeSessionDurations(tp.sessionDurations).map((d) => `${d} min`));
        setBuffer(labelForBufferMinutes(tp.bufferMinutes ?? DEFAULT_BUFFER_MINUTES));
        setBookingWindow(labelForAdvanceBookingDays(tp.advanceBookingDays ?? DEFAULT_ADVANCE_BOOKING_DAYS));
        setCancelPolicy(labelForCancellationNoticeHours(tp.cancellationNoticeHours ?? DEFAULT_CANCELLATION_NOTICE_HOURS));
        setPauseProfile(!tp.isAccepting);
      }
    }
  }, [meQ.data, dirty]);

  const updateSettingsM = trpc.users.updateTeacherSettings.useMutation({
    onSuccess: async () => {
      setSaveError(null);
      setSaveMessage("Settings saved.");
      setDirty(false);
      await meQ.refetch();
    },
    onError: (err) => {
      setSaveMessage(null);
      setSaveError(err.message || "Could not save settings.");
    },
  });

  function markDirty() {
    setSaveMessage(null);
    setSaveError(null);
    setDirty(true);
  }

  const handlePhotoUpload = async (file: File) => {
    setPhotoError(null);
    const preview = URL.createObjectURL(file);
    setPhotoPreviewUrl(preview);
    try {
      await clerkUser?.setProfileImage({ file });
      await meQ.refetch();
    } catch {
      setPhotoError("Couldn't upload that photo. Please try a JPG or PNG under 2 MB.");
    }
  };

  const handleSave = () => {
    if (!firstName.trim()) {
      setSaveError("First name is required.");
      return;
    }
    const parsedRate = Number.parseFloat(hourlyRateInput || "0");
    const hourlyRate = Number.isFinite(parsedRate) ? Math.max(0, parsedRate) : 0;
    const sessionDurations = normalizeSessionDurations(
      activeDurations.map((d) => Number.parseInt(d, 10))
    );
    const bufferMinutes = buffer === "No buffer" ? 0 : buffer === "30 min" ? 30 : 15;
    const advanceBookingDays =
      bookingWindow === "Up to 1 week" ? 7 : bookingWindow === "Up to 1 month" ? 30 : 14;
    const cancellationNoticeHours =
      cancelPolicy === "48 hours notice" ? 48 : cancelPolicy === "72 hours notice" ? 72 : 24;

    updateSettingsM.mutate({
      firstName,
      lastName,
      bio,
      hourlyRate,
      isAccepting: !pauseProfile,
      sessionDurations,
      bufferMinutes,
      advanceBookingDays,
      cancellationNoticeHours,
    });
  };

  const handleDeleteAccount = async () => {
    try {
      await clerkUser?.delete();
      router.push("/");
    } catch {
      setSaveError("Could not delete account right now. Please try again.");
      setConfirmDelete(false);
    }
  };

  const fadeUp = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" as const },
  };

  const topics = meQ.data?.teacherProfile?.topics ?? [];
  const stripeConnected = Boolean(meQ.data?.teacherProfile?.stripeConnectId);
  const avatarSrc = photoPreviewUrl ?? clerkUser?.imageUrl ?? meQ.data?.imageUrl ?? null;
  const hourlyRateNum = Math.max(0, Number.parseFloat(hourlyRateInput || "0") || 0);

  return (
    <div className="w-full max-w-4xl mx-auto px-6 lg:px-8 pb-32">
      <motion.div className="pt-12 pb-8" {...fadeUp}>
        <h1 className="text-[32px] font-bold text-ink leading-tight">
          <span className="font-hand inline-block" style={{ transform: "rotate(-2deg)" }}>Settings</span>
        </h1>
        {saveMessage && <p className="mt-3 text-[14px] text-emerald-700">{saveMessage}</p>}
        {saveError && <p className="mt-3 text-[14px] text-red-600">{saveError}</p>}
      </motion.div>

      {/* Section 1 — Profile */}
      <motion.section {...fadeUp} className="mb-4">
        <h2 className="text-[20px] font-bold text-ink mb-6">Profile</h2>

        {/* Photo */}
        <div className="flex items-center gap-6 mb-6">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-24 h-24 rounded-full border-2 border-dashed border-ink/[0.15] flex items-center justify-center overflow-hidden"
          >
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="w-8 h-8 text-ink/30">
                <rect x="3" y="6" width="18" height="14" rx="2" />
                <circle cx="12" cy="13" r="3.5" />
                <path d="M9 6L10 4h4l1 2" />
              </svg>
            )}
          </button>
          <div>
            <SketchButton variant="ghost" className="!text-[13px] !px-4 !py-1.5" onClick={() => fileInputRef.current?.click()}>
              Upload photo
            </SketchButton>
            <p className="text-[12px] text-ink/40 mt-1">JPG or PNG, max 2 MB</p>
            {photoError && <p className="text-[12px] text-red-600 mt-1">{photoError}</p>}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handlePhotoUpload(file);
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <SketchInput value={firstName} onChange={(v) => { setFirstName(v); markDirty(); }} placeholder="First name" />
          <SketchInput value={lastName} onChange={(v) => { setLastName(v); markDirty(); }} placeholder="Last name" />
        </div>
        <SketchTextarea value={bio} onChange={(v) => { setBio(v); markDirty(); }} placeholder="Tell learners about your background..." height="140px" maxLength={500} />
      </motion.section>

      <SketchDivider className="my-12" />

      {/* Section 2 — What You Teach */}
      <motion.section {...fadeUp} className="mb-4">
        <h2 className="text-[20px] font-bold text-ink mb-6">What you teach</h2>
        {topics.length === 0 ? (
          <p className="text-[14px] text-ink-muted">No topics added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <span key={t.id} className="px-3 py-1 rounded-full bg-ink/[0.05] text-[13px] text-ink font-medium">
                {t.name}
              </span>
            ))}
          </div>
        )}
      </motion.section>

      <SketchDivider className="my-12" />

      {/* Section 3 — Availability */}
      <motion.section {...fadeUp} className="mb-4">
        <h2 className="text-[20px] font-bold text-ink mb-6">Availability &amp; sessions</h2>
        <div className="mb-6">
          <p className="text-[14px] text-ink-muted mb-3">Session durations</p>
          <PillSelect options={DURATIONS} selected={activeDurations} onToggle={(v) => {
            setActiveDurations((prev) => {
              const next = prev.includes(v) ? prev.filter((d) => d !== v) : [...prev, v];
              return next.length > 0 ? next : prev;
            });
            markDirty();
          }} multi />
        </div>
        <div className="mb-6">
          <p className="text-[14px] text-ink-muted mb-3">Buffer time</p>
          <PillSelect options={BUFFER_OPTIONS} selected={buffer} onToggle={(v) => { setBuffer(v); markDirty(); }} />
        </div>
        <div className="mb-6">
          <p className="text-[14px] text-ink-muted mb-3">Advance booking window</p>
          <PillSelect options={BOOKING_OPTIONS} selected={bookingWindow} onToggle={(v) => { setBookingWindow(v); markDirty(); }} />
        </div>
        <div>
          <p className="text-[14px] text-ink-muted mb-3">Cancellation policy</p>
          <PillSelect options={CANCEL_OPTIONS} selected={cancelPolicy} onToggle={(v) => { setCancelPolicy(v); markDirty(); }} />
        </div>
      </motion.section>

      <SketchDivider className="my-12" />

      {/* Section 4 — Pricing */}
      <motion.section {...fadeUp} className="mb-4">
        <h2 className="text-[20px] font-bold text-ink mb-6">Pricing</h2>
        <div className="flex items-center gap-3 mb-6">
          <span className="text-[14px] text-ink-muted w-40 shrink-0">Hourly rate (₹)</span>
          <SketchInput
            type="number"
            value={hourlyRateInput}
            onChange={(v) => { setHourlyRateInput(v); markDirty(); }}
            placeholder="0"
            className="flex-1 max-w-[200px]"
          />
        </div>

        <div className="flex items-center gap-4 mb-6">
          <button type="button" onClick={() => { setFreeIntro(!freeIntro); markDirty(); }} className="relative w-12 h-6 shrink-0">
            <svg viewBox="0 0 48 24" className="w-full h-full">
              <rect x="1" y="1" width="46" height="22" rx="11" fill={freeIntro ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={freeIntro ? "text-ink" : "text-ink/[0.15]"} />
              <circle cx={freeIntro ? 36 : 12} cy="12" r="8" fill={freeIntro ? "#F9F8F6" : "currentColor"} className={freeIntro ? "" : "text-ink/30"} />
            </svg>
          </button>
          <span className="text-[14px] text-ink">Offer a free 15-minute intro call</span>
        </div>

        <SketchCard className="p-5">
          <p className="text-[13px] text-ink-muted mb-2">What learners see when booking:</p>
          {activeDurations.map((dur) => {
            const mins = Number.parseInt(dur, 10) || 60;
            const computed = Math.round((hourlyRateNum * mins) / 60);
            return (
              <div key={dur} className="flex justify-between py-1.5 text-[14px]">
                <span className="text-ink">{dur}</span>
                <span className="font-hand text-ink font-bold">₹{computed.toLocaleString("en-IN")}</span>
              </div>
            );
          })}
          {freeIntro && (
            <div className="flex justify-between py-1.5 text-[14px]">
              <span className="text-ink">15 min intro</span>
              <span className="font-hand text-ink font-bold">Free</span>
            </div>
          )}
        </SketchCard>
      </motion.section>

      <SketchDivider className="my-12" />

      {/* Section 5 — Payout & Account */}
      <motion.section {...fadeUp} className="mb-4">
        <h2 className="text-[20px] font-bold text-ink mb-6">Payout &amp; account</h2>
        <SketchCard className="p-5 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full inline-block ${stripeConnected ? "bg-ink" : "bg-ink/30"}`} />
            <span className="text-[15px] font-medium text-ink">
              {stripeConnected ? "Stripe Connect — Connected" : "Stripe Connect — Setup pending"}
            </span>
          </div>
          <p className="text-[14px] text-ink-muted ml-5 mb-4">
            {stripeConnected ? "Connected payout account active" : "Connect Stripe to receive automated weekly payouts"}
          </p>
          <div>
            <p className="text-[14px] text-ink-muted mb-3">Payout schedule</p>
            <PillSelect options={PAYOUT_OPTIONS} selected={payoutSchedule} onToggle={(v) => { setPayoutSchedule(v); markDirty(); }} />
          </div>
        </SketchCard>

        <SketchDivider className="my-8" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[15px] text-ink font-medium">Pause my profile</p>
            <p className="text-[13px] text-ink/40">Hide from discovery while keeping your account active.</p>
          </div>
          <button type="button" onClick={() => { setPauseProfile(!pauseProfile); markDirty(); }} className="relative w-12 h-6 shrink-0">
            <svg viewBox="0 0 48 24" className="w-full h-full">
              <rect x="1" y="1" width="46" height="22" rx="11" fill={pauseProfile ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={pauseProfile ? "text-ink" : "text-ink/[0.15]"} />
              <circle cx={pauseProfile ? 36 : 12} cy="12" r="8" fill={pauseProfile ? "#F9F8F6" : "currentColor"} className={pauseProfile ? "" : "text-ink/30"} />
            </svg>
          </button>
        </div>

        {confirmDelete ? (
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[13px] text-red-600">Permanently delete your account?</span>
            <SketchButton variant="primary" className="!text-[12px] !px-3 !py-1.5" onClick={() => void handleDeleteAccount()}>
              Confirm delete
            </SketchButton>
            <SketchButton variant="ghost" className="!text-[12px] !px-3 !py-1.5" onClick={() => setConfirmDelete(false)}>
              Cancel
            </SketchButton>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="text-[13px] text-ink/40 hover:text-red-600 transition-colors mt-4"
          >
            Delete account
          </button>
        )}
      </motion.section>

      {/* Sticky Save Bar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" as const }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-warm-white border-t border-ink/[0.08]"
          >
            <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
              <span className="text-[14px] text-ink-muted">You have unsaved changes</span>
              <div className="flex gap-3">
                <SketchButton variant="ghost" className="!text-[13px] !px-4 !py-2" onClick={syncFromUser}>Discard</SketchButton>
                <SketchButton
                  variant="primary"
                  className="!text-[13px] !px-5 !py-2"
                  onClick={handleSave}
                  disabled={updateSettingsM.isPending}
                >
                  {updateSettingsM.isPending ? "Saving..." : "Save changes"}
                </SketchButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
