import { Clock, MapPin } from "lucide-react";
import {
  formatAddressLines,
  formatHoursRange,
  hasAddress,
  hasOpeningHours,
} from "@/lib/business";
import type { OpeningHours, SiteAddress } from "@/lib/types";

type BusinessDetailsProps = {
  address?: SiteAddress | null;
  hours?: OpeningHours | null;
  className?: string;
};

export function BusinessDetails({
  address,
  hours,
  className,
}: BusinessDetailsProps) {
  const addressLines = formatAddressLines(address);
  const showAddress = hasAddress(address);
  const showHours = hasOpeningHours(hours);

  if (!showAddress && !showHours) return null;

  return (
    <div className={className}>
      {showAddress ? (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
            <MapPin className="size-3.5" />
            Address
          </p>
          <address className="text-sm leading-relaxed text-white/75 not-italic">
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
      ) : null}

      {showHours && hours ? (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
            <Clock className="size-3.5" />
            Hours
          </p>
          <dl className="space-y-1 text-sm">
            {hours.days.map((day) => {
              const range = formatHoursRange(day);
              if (!range) return null;
              return (
                <div
                  key={day.day}
                  className="flex items-baseline justify-between gap-4"
                >
                  <dt className="text-white/55">{day.label}</dt>
                  <dd className="tabular-nums text-white/80">{range}</dd>
                </div>
              );
            })}
          </dl>
          {hours.note.trim() ? (
            <p className="mt-2 text-xs text-white/45">{hours.note}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
