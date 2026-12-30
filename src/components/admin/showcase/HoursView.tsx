"use client";

import { useState } from "react";
import { Clock, Loader2, Minus, Plus, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { hasOpeningHours } from "@/lib/business";
import { canSaveCmsLocally, saveCmsPatch } from "@/lib/cms-client-save";
import {
  HUB_ELEVATED_CARD_CLASS,
  HUB_FIELD_CLASS,
  HUB_ICON_WELL_CLASS,
} from "@/lib/surfaces";
import type { OpeningHours, OpeningHoursDay, WeekDay } from "@/lib/types";
import { cn } from "@/lib/utils";

const WEEKDAY_IDS: WeekDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

const STEP = 15;
const MINUTES_IN_DAY = 24 * 60;

function storedToMinutes(value: string): number | null {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
  return hour * 60 + minute;
}

function minutesToStored(mins: number): string {
  const wrapped = ((mins % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const hour = Math.floor(wrapped / 60);
  const minute = wrapped % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function clockParts(value: string) {
  const mins = storedToMinutes(value);
  if (mins == null) return null;
  const hour24 = Math.floor(mins / 60);
  const minute = mins % 60;
  return {
    time: `${hour24 % 12 || 12}:${String(minute).padStart(2, "0")}`,
    period: hour24 >= 12 ? "PM" : "AM",
  };
}

function formatSpan(open: string, close: string) {
  const start = storedToMinutes(open);
  const end = storedToMinutes(close);
  if (start == null || end == null) return null;
  let mins = end - start;
  if (mins <= 0) mins += MINUTES_IN_DAY;
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

function nudgeTime(value: string, delta: number, fallback: string) {
  const current = storedToMinutes(value) ?? storedToMinutes(fallback) ?? 9 * 60;
  return minutesToStored(current + delta);
}

function TimeControl({
  label,
  value,
  fallback,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  fallback: string;
  disabled?: boolean;
  onChange: (next: string) => void;
}) {
  const parts = clockParts(value);
  return (
    <div
      className={cn(
        "inline-flex w-[9.75rem] shrink-0 items-center rounded-full outline outline-1",
        parts
          ? "bg-[#101010] outline-[#2e2e2e]"
          : "bg-[#161616] outline-[#2a2a2a]"
      )}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(nudgeTime(value, -STEP, fallback))}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#8a8a8a] transition-colors hover:bg-[#242424] hover:text-white disabled:text-[#4a4a4a]"
        aria-label={`Earlier ${label}`}
      >
        <Minus className="size-3.5" />
      </button>
      <span className="flex min-w-0 flex-1 items-baseline justify-center gap-1 tabular-nums">
        {parts ? (
          <>
            <span className="text-[13px] font-semibold text-white">{parts.time}</span>
            <span className="text-[10px] font-bold tracking-wide text-[#8a8a8a]">
              {parts.period}
            </span>
          </>
        ) : (
          <span className="text-[13px] text-[#5c5c5c]">--:--</span>
        )}
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(nudgeTime(value, STEP, fallback))}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#8a8a8a] transition-colors hover:bg-[#242424] hover:text-white disabled:text-[#4a4a4a]"
        aria-label={`Later ${label}`}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function HoursView({ hours: initialHours }: { hours: OpeningHours }) {
  const router = useRouter();
  const [hours, setHours] = useState(initialHours);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const filled = hasOpeningHours(hours);
  const closedCount = hours.days.filter((day) => day.closed).length;
  const openCount = hours.days.filter(
    (day) => !day.closed && day.open.trim() && day.close.trim()
  ).length;

  function updateDay(day: WeekDay, patch: Partial<OpeningHoursDay>) {
    setHours((current) => ({
      ...current,
      days: current.days.map((item) =>
        item.day === day ? { ...item, ...patch } : item
      ),
    }));
  }

  function fillWeekdays() {
    setHours((current) => ({
      ...current,
      days: current.days.map((day) =>
        WEEKDAY_IDS.includes(day.day)
          ? { ...day, open: "09:00", close: "17:00", closed: false }
          : day
      ),
    }));
  }

  function clearAll() {
    setHours((current) => ({
      ...current,
      note: "",
      days: current.days.map((day) => ({
        ...day,
        open: "",
        close: "",
        closed: false,
      })),
    }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");
    const result = await saveCmsPatch({ openingHours: hours });
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Hours saved. Refresh the public site to see them.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Clock}
        title="Opening & closing hours"
        eyebrow="Simple edits"
        badgeLabel={canSaveCmsLocally() ? "Editable" : "Dev save"}
        stats={[
          { label: "open days", value: openCount },
          { label: "closed", value: closedCount },
        ]}
        actions={
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02] disabled:bg-[#3a3a3a] disabled:text-[#8a8a8a]"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            Save hours
          </button>
        }
      />

      {message ? (
        <p className="rounded-xl bg-primary px-4 py-3 text-sm font-medium text-black">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-[#3a1515] px-4 py-3 text-sm text-[#f0b4b4]">
          {error}
        </p>
      ) : null}

      <section
        className={cn(
          HUB_ELEVATED_CARD_CLASS,
          "relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6"
        )}
      >
        <header className="relative mb-5 flex flex-wrap items-start gap-3">
          <span
            className={cn(
              HUB_ICON_WELL_CLASS,
              "flex size-10 shrink-0 items-center justify-center rounded-xl"
            )}
          >
            <Clock className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-semibold text-white">Weekly schedule</h2>
            <p className="mt-0.5 max-w-xl text-xs text-[#8a8a8a]">
              Tap + or − to set a time. Empty days stay hidden on the public
              site.
            </p>
          </div>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold",
              filled ? "bg-primary text-black" : "bg-[#2a2a2a] text-[#c8c8c8]"
            )}
          >
            {filled ? "Visible on site" : "Hidden on site"}
          </span>
        </header>

        <div className="relative mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fillWeekdays}
            className="rounded-full bg-[#2a2a2a] px-3 py-1.5 text-[11px] font-semibold text-white outline outline-1 outline-[#3a3a3a] transition-colors hover:bg-[#333]"
          >
            Weekdays 9:00 AM – 5:00 PM
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#8a8a8a] transition-colors hover:text-white"
          >
            Clear all
          </button>
        </div>

        <div className="relative">
          <div className="mb-1 hidden items-center gap-3 px-4 sm:flex">
            <span className="w-24 text-[10px] font-bold tracking-[0.14em] text-[#6b6b6b] uppercase">
              Day
            </span>
            <span className="w-[9.75rem] text-[10px] font-bold tracking-[0.14em] text-[#6b6b6b] uppercase">
              Opens
            </span>
            <span className="w-4" />
            <span className="w-[9.75rem] text-[10px] font-bold tracking-[0.14em] text-[#6b6b6b] uppercase">
              Closes
            </span>
          </div>
          <div className="overflow-hidden rounded-2xl bg-[#141414] outline outline-1 outline-[#2e2e2e]">
            {hours.days.map((day, index) => {
              const span = day.closed ? null : formatSpan(day.open, day.close);
              return (
                <div
                  key={day.day}
                  className={cn(
                    "flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex-nowrap sm:px-4",
                    index > 0 && "border-t border-[#2a2a2a]",
                    day.closed ? "bg-[#121212]" : "hover:bg-[#191919]"
                  )}
                >
                  <p
                    className={cn(
                      "w-24 shrink-0 text-[13px] font-semibold",
                      day.closed ? "text-[#7a7a7a]" : "text-white"
                    )}
                  >
                    {day.label}
                  </p>

                  {day.closed ? (
                    <p className="min-w-0 flex-1 text-xs text-[#7a7a7a]">Closed all day</p>
                  ) : (
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      <TimeControl
                        label="Opens"
                        value={day.open}
                        fallback="09:00"
                        onChange={(open) => updateDay(day.day, { open })}
                      />
                      <span className="hidden w-4 text-center text-[#4a4a4a] sm:inline">→</span>
                      <TimeControl
                        label="Closes"
                        value={day.close}
                        fallback="17:00"
                        onChange={(close) => updateDay(day.day, { close })}
                      />
                      {span ? (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-black">
                          {span}
                        </span>
                      ) : null}
                    </div>
                  )}

                  <div className="ml-auto flex shrink-0 rounded-full bg-[#101010] p-0.5">
                    <button
                      type="button"
                      onClick={() => updateDay(day.day, { closed: false })}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        !day.closed
                          ? "bg-primary text-black"
                          : "text-[#7a7a7a] hover:text-white"
                      )}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDay(day.day, { closed: true })}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        day.closed
                          ? "bg-[#2a2a2a] text-white"
                          : "text-[#7a7a7a] hover:text-white"
                      )}
                    >
                      Closed
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <label className="relative mt-5 block space-y-1.5">
          <span className="text-xs font-medium text-[#c8c8c8]">Note</span>
          <input
            type="text"
            value={hours.note}
            onChange={(e) =>
              setHours((current) => ({ ...current, note: e.target.value }))
            }
            placeholder="Optional — e.g. Closed on public holidays"
            className={HUB_FIELD_CLASS}
          />
        </label>
      </section>
    </div>
  );
}
