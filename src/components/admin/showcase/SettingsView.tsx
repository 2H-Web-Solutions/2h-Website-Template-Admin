"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Facebook,
  Github,
  Instagram,
  Link2,
  Linkedin,
  Loader2,
  MapPin,
  Palette,
  Save,
  Settings,
  Twitter,
  Type,
  type LucideIcon,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { emptyAddress, formatAddressLine, hasAddress } from "@/lib/business";
import { canSaveCmsLocally, saveCmsPatch } from "@/lib/cms-client-save";
import { HUB_ELEVATED_CARD_CLASS, HUB_FIELD_CLASS, HUB_ICON_WELL_CLASS } from "@/lib/surfaces";
import type { NavigationConfig, SiteSettings, SocialLinks } from "@/lib/types";
import { cn } from "@/lib/utils";

const SOCIALS: { key: keyof SocialLinks; label: string; Icon: LucideIcon }[] = [
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "twitter", label: "X / Twitter", Icon: Twitter },
  { key: "github", label: "GitHub", Icon: Github },
  { key: "facebook", label: "Facebook", Icon: Facebook },
];

function Card({
  title,
  description,
  icon: Icon,
  aside,
  className,
  children,
}: {
  title: string;
  description?: string;
  icon: LucideIcon;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        HUB_ELEVATED_CARD_CLASS,
        "relative overflow-hidden rounded-[1.5rem] p-5 sm:p-6",
        className
      )}
    >
      <header className="mb-5 flex items-start gap-3">
        <span
          className={cn(
            HUB_ICON_WELL_CLASS,
            "flex size-10 shrink-0 items-center justify-center rounded-xl"
          )}
        >
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-white">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-white/45">{description}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
        copied
          ? "bg-primary/15 text-primary"
          : "text-white/35 opacity-0 group-hover:opacity-100 hover:bg-white/[0.08] hover:text-white focus-visible:opacity-100"
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

function Swatch({ label, color }: { label: string; color?: string }) {
  return (
    <div className="group min-w-0 rounded-2xl bg-white/[0.03] p-2 outline outline-1 outline-white/[0.07] transition-[outline-color] hover:outline-white/[0.16]">
      <div
        className="h-16 rounded-xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
        style={
          color
            ? { backgroundColor: color }
            : {
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0 6px, transparent 6px 12px)",
              }
        }
      />
      <div className="mt-2 flex items-center justify-between gap-1 px-1">
        <div className="min-w-0">
          <p className="truncate text-[11px] text-white/55">{label}</p>
          <p className="font-mono text-[11px] font-semibold text-white/90 uppercase">
            {color || "Not set"}
          </p>
        </div>
        {color ? <CopyButton value={color} label={`${label} color`} /> : null}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-white/75">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={HUB_FIELD_CLASS}
      />
    </label>
  );
}

export function SettingsView({
  settings: initialSettings,
  navigation: initialNavigation,
}: {
  settings: SiteSettings;
  navigation: NavigationConfig;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [ctaLabel, setCtaLabel] = useState(initialNavigation.headerCtaLabel);
  const [ctaHref, setCtaHref] = useState(initialNavigation.headerCtaHref);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const accent = settings.accentColor;
  const connected = SOCIALS.filter(({ key }) => settings.socialLinks[key]).length;
  const addressFilled = hasAddress(settings.address);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");
    const result = await saveCmsPatch({
      settings: {
        siteName: settings.siteName,
        tagline: settings.tagline,
        siteUrl: settings.siteUrl,
        contactEmail: settings.contactEmail,
        footerText: settings.footerText,
        address: settings.address,
        socialLinks: settings.socialLinks,
      },
      navigation: {
        headerCtaLabel: ctaLabel,
        headerCtaHref: ctaHref,
      },
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Settings saved. Refresh the public site to see them.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Settings}
        title="Settings & Branding"
        eyebrow="Simple edits"
        badgeLabel={canSaveCmsLocally() ? "Editable" : "Dev save"}
        stats={[
          { label: "accent", value: accent.toUpperCase() },
          { label: "maintenance", value: settings.maintenanceMode ? "on" : "off" },
        ]}
        actions={
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            Save settings
          </button>
        }
      />

      {message ? (
        <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <section className={cn(HUB_ELEVATED_CARD_CLASS, "relative overflow-hidden rounded-[1.75rem]")}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 60% 90% at 0% 0%, ${accent}2e 0%, transparent 60%)`,
          }}
        />
        <div className="relative flex flex-wrap items-center gap-6 p-6 sm:p-7">
          <div
            className="flex size-24 shrink-0 items-center justify-center rounded-3xl bg-[#121212] p-4 outline outline-1 outline-white/[0.1]"
            style={{ boxShadow: `0 20px 40px -18px ${accent}80` }}
          >
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.logoUrl} alt={settings.siteName} className="max-h-full max-w-full object-contain" />
            ) : (
              <span className="text-3xl font-bold text-white">{settings.siteName.charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
              <Palette className="size-3.5" style={{ color: accent }} />
              Brand
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {settings.siteName || "Untitled site"}
            </h2>
            {settings.tagline ? (
              <p className="mt-1 max-w-xl text-sm text-white/55">{settings.tagline}</p>
            ) : null}
            <p className="mt-3 text-[11px] text-white/40">
              Logo, favicon, and colors stay view-only.
            </p>
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-3 border-t border-white/[0.06] p-4 sm:grid-cols-4 sm:p-5">
          <Swatch label="Primary" color={accent} />
          <Swatch label="Secondary" color={settings.secondaryColor} />
          <Swatch label="Background" color={settings.backgroundColor} />
          <Swatch label="Text" color={settings.textColor} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Site identity" description="Name, tagline, URL and contact basics." icon={Type}>
          <div className="grid gap-3">
            <Field
              label="Site name"
              value={settings.siteName}
              onChange={(siteName) => setSettings((current) => ({ ...current, siteName }))}
            />
            <Field
              label="Tagline"
              value={settings.tagline}
              onChange={(tagline) => setSettings((current) => ({ ...current, tagline }))}
            />
            <Field
              label="Site URL"
              type="url"
              value={settings.siteUrl}
              onChange={(siteUrl) => setSettings((current) => ({ ...current, siteUrl }))}
              placeholder="https://example.com"
            />
            <Field
              label="Contact email"
              type="email"
              value={settings.contactEmail}
              onChange={(contactEmail) => setSettings((current) => ({ ...current, contactEmail }))}
            />
            <Field
              label="Footer text"
              value={settings.footerText}
              onChange={(footerText) => setSettings((current) => ({ ...current, footerText }))}
            />
          </div>
        </Card>

        <Card
          title="Links"
          description="Header button and social profiles."
          icon={Link2}
          aside={
            <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/60 tabular-nums">
              {connected}/{SOCIALS.length} connected
            </span>
          }
        >
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Field
              label="Header button label"
              value={ctaLabel}
              onChange={setCtaLabel}
              placeholder="Get in touch"
            />
            <Field
              label="Header button URL"
              value={ctaHref}
              onChange={setCtaHref}
              placeholder="/contact"
            />
          </div>
          <div className="grid gap-3">
            {SOCIALS.map(({ key, label, Icon }) => (
              <label key={key} className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    settings.socialLinks[key]
                      ? "bg-primary/15 text-primary"
                      : "bg-white/[0.05] text-white/35"
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="w-24 shrink-0 text-xs text-white/70">{label}</span>
                <input
                  type="url"
                  value={settings.socialLinks[key]}
                  onChange={(e) =>
                    setSettings((current) => ({
                      ...current,
                      socialLinks: { ...current.socialLinks, [key]: e.target.value },
                    }))
                  }
                  placeholder="https://"
                  className={HUB_FIELD_CLASS}
                />
              </label>
            ))}
          </div>
        </Card>
      </div>

      <Card
        title="Address"
        description="Empty by default. Public pages only show this when a site fills it."
        icon={MapPin}
        aside={
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/60">
            {addressFilled ? "On public site" : "Hidden on public site"}
          </span>
        }
      >
        <Field
          label="Address"
          value={formatAddressLine(settings.address)}
          onChange={(line1) =>
            setSettings((current) => ({
              ...current,
              address: { ...emptyAddress(), line1 },
            }))
          }
          placeholder="Street, city, country"
        />
      </Card>
    </div>
  );
}
