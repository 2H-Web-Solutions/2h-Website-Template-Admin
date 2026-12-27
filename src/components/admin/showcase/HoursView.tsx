"use client";

import { Clock } from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { formatHoursRange, hasOpeningHours } from "@/lib/business";
import { HUB_ELEVATED_CARD_CLASS, HUB_ICON_WELL_CLASS } from "@/lib/surfaces";
import type { OpeningHours } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HoursView({ hours }: { hours: OpeningHours }) {
  const filled = hasOpeningHours(hours);
  const closedCount = hours.days.filter((day) => day.closed).length;
  const openCount = hours.days.filter(
    (day) => !day.closed && day.open.trim() && day.close.trim()
  ).length;

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Clock}
        title="Opening & closing hours"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "days listed", value: hours.days.length },
          { label: "set", value: filled ? openCount + closedCount : 0 },
        ]}
      />

      <section
        className={cn(
          HUB_ELEVATED_CARD_CLASS,
          "relative overflow-hidden rounded-[1.5rem] p-5 sm:p-6"
        )}
      >
        <header className="mb-5 flex items-start gap-3">
          <span
            className={cn(
              HUB_ICON_WELL_CLASS,
              "flex size-10 shrink-0 items-center justify-center rounded-xl"
            )}
          >
            <Clock className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-semibold text-white">Weekly hours</h2>
            <p className="mt-0.5 text-xs text-white/45">
              Empty by default. Public pages only show this when a site fills the
              days.
            </p>
          </div>
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/60">
            {filled ? "On public site" : "Hidden on public site"}
          </span>
        </header>

        <dl className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-white/[0.02] outline outline-1 outline-white/[0.06]">
          {hours.days.map((day) => {
            const range = formatHoursRange(day);
            return (
              <div
                key={day.day}
                className="flex items-center gap-4 px-4 py-3.5"
              >
                <dt className="w-28 shrink-0 text-[13px] font-medium text-white/85">
                  {day.label}
                </dt>
                <dd
                  className={cn(
                    "min-w-0 flex-1 text-[13px] tabular-nums",
                    range
                      ? day.closed
                        ? "text-white/50"
                        : "text-white/90"
                      : "text-white/30"
                  )}
                >
                  {range || "—"}
                </dd>
              </div>
            );
          })}
        </dl>

        {hours.note.trim() ? (
          <p className="mt-4 text-xs leading-relaxed text-white/50">
            {hours.note}
          </p>
        ) : (
          <p className="mt-4 text-xs text-white/30">No hours note set.</p>
        )}
      </section>
    </div>
  );
}
