import type { OpeningHours, OpeningHoursDay, SiteAddress } from "@/lib/types";

export const WEEK_DAYS: OpeningHoursDay[] = [
  { day: "monday", label: "Monday", open: "", close: "", closed: false },
  { day: "tuesday", label: "Tuesday", open: "", close: "", closed: false },
  { day: "wednesday", label: "Wednesday", open: "", close: "", closed: false },
  { day: "thursday", label: "Thursday", open: "", close: "", closed: false },
  { day: "friday", label: "Friday", open: "", close: "", closed: false },
  { day: "saturday", label: "Saturday", open: "", close: "", closed: false },
  { day: "sunday", label: "Sunday", open: "", close: "", closed: false },
];

export function emptyOpeningHours(): OpeningHours {
  return {
    note: "",
    days: WEEK_DAYS.map((day) => ({ ...day })),
  };
}

export function emptyAddress(): SiteAddress {
  return {
    line1: "",
    line2: "",
    city: "",
    region: "",
    postalCode: "",
    country: "",
  };
}

export function normalizeOpeningHours(
  raw?: Partial<OpeningHours> | null
): OpeningHours {
  const fallback = emptyOpeningHours();
  const byDay = new Map(
    (raw?.days ?? []).map((day) => [day.day, day] as const)
  );
  return {
    note: raw?.note ?? "",
    days: fallback.days.map((day) => {
      const match = byDay.get(day.day);
      return {
        ...day,
        open: match?.open ?? "",
        close: match?.close ?? "",
        closed: Boolean(match?.closed),
        label: match?.label || day.label,
      };
    }),
  };
}

export function normalizeAddress(
  raw?: Partial<SiteAddress> | null
): SiteAddress {
  const fallback = emptyAddress();
  return {
    line1: raw?.line1 ?? fallback.line1,
    line2: raw?.line2 ?? fallback.line2,
    city: raw?.city ?? fallback.city,
    region: raw?.region ?? fallback.region,
    postalCode: raw?.postalCode ?? fallback.postalCode,
    country: raw?.country ?? fallback.country,
  };
}

export function hasOpeningHours(hours?: OpeningHours | null): boolean {
  if (!hours) return false;
  return hours.days.some(
    (day) => day.closed || (day.open.trim() && day.close.trim())
  );
}

export function hasAddress(address?: SiteAddress | null): boolean {
  if (!address) return false;
  return Boolean(
    address.line1.trim() ||
      address.line2.trim() ||
      address.city.trim() ||
      address.region.trim() ||
      address.postalCode.trim() ||
      address.country.trim()
  );
}

export function formatAddressLine(address?: SiteAddress | null): string {
  if (!address || !hasAddress(address)) return "";
  const cityLine = [address.city, address.region, address.postalCode]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  return [address.line1, address.line2, cityLine, address.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

export function formatAddressLines(address?: SiteAddress | null): string[] {
  const line = formatAddressLine(address);
  return line ? [line] : [];
}

export function formatHoursRange(day: OpeningHoursDay): string {
  if (day.closed) return "Closed";
  if (day.open.trim() && day.close.trim()) {
    return `${day.open} – ${day.close}`;
  }
  return "";
}
