"use client";

import React, { useState } from "react";
import { TransactionRow } from "@/components/teacher/TransactionRow";
import { SketchDivider } from "@/components/ui/SketchDivider";
import { SketchButton } from "@/components/ui/SketchButton";

export interface TeacherTransactionItem {
  id: string;
  topic: string;
  learner: string;
  date: string;
  amount: number;
  status: "Paid" | "Pending";
}

export function TransactionsList({
  transactions,
  stripeConnected,
}: {
  transactions: TeacherTransactionItem[];
  stripeConnected: boolean;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? transactions : transactions.slice(0, 12);

  return (
    <>
      <div className="mb-12 mt-8">
        <h3 className="text-[20px] font-bold text-ink mb-5">
          Recent <span className="font-hand" style={{ transform: "rotate(-1deg)", display: "inline-block" }}>transactions</span>
        </h3>
        {visible.length === 0 ? (
          <p className="text-[14px] text-ink-muted">No transactions yet.</p>
        ) : (
          <div className="flex flex-col">
            {visible.map((p, i) => (
              <React.Fragment key={p.id}>
                <TransactionRow
                  topic={p.topic}
                  learner={p.learner}
                  date={p.date}
                  amount={p.amount}
                  status={p.status}
                />
                {i < visible.length - 1 && <SketchDivider />}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <SketchDivider />

      <div className="mt-8">
        <h3 className="text-[20px] font-bold text-ink mb-5">
          Payout <span className="font-hand" style={{ transform: "rotate(-1deg)", display: "inline-block" }}>settings</span>
        </h3>
        <div className="relative p-6 rounded-2xl border border-ink/10 bg-warm-white">
          <div className="flex items-center gap-3 mb-4">
            <span className={`w-2.5 h-2.5 rounded-full inline-block ${stripeConnected ? "bg-ink" : "bg-ink/30"}`} />
            <span className="text-[15px] font-medium text-ink">
              {stripeConnected ? "Stripe Connect — Connected" : "Stripe Connect — Setup pending"}
            </span>
          </div>
          <div className="flex flex-col gap-2 text-[14px] text-ink-muted ml-5">
            <span>
              {stripeConnected
                ? "Payouts enabled via your connected Stripe account"
                : "Complete Stripe Connect onboarding in Teacher Settings to receive payouts"}
            </span>
            <span>Payout schedule: Weekly every Monday</span>
          </div>
          <div className="flex gap-3 mt-6 flex-wrap">
            <SketchButton variant="ghost" href="/teacher-settings" className="!text-[13px] !px-4 !py-2">
              Manage payout settings
            </SketchButton>
            {transactions.length > 12 && (
              <SketchButton
                variant="ghost"
                onClick={() => setShowAll((v) => !v)}
                className="!text-[13px] !px-4 !py-2"
              >
                {showAll ? "Show recent 12" : `View full transaction history (${transactions.length})`}
              </SketchButton>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
