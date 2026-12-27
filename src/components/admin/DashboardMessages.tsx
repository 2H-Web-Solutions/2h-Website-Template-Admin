"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Inbox, Mail } from "lucide-react";
import { subscribeSubmissions } from "@/lib/form-submissions";
import {
  HUB_ELEVATED_INSET_CLASS,
  HUB_ICON_WELL_CLASS,
} from "@/lib/surfaces";
import type { LeadSubmission } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DashboardMessages() {
  const [leads, setLeads] = useState<LeadSubmission[]>([]);

  useEffect(() => {
    return subscribeSubmissions(setLeads);
  }, []);

  const latest = leads.slice(0, 3);
  const unread = leads.filter((lead) => lead.status === "new").length;

  return (
    <div className="flex flex-col p-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2.5">
          <span
            className={cn(
              HUB_ICON_WELL_CLASS,
              "flex size-8 items-center justify-center rounded-lg"
            )}
          >
            <Inbox className="size-3.5" />
          </span>
          <h2 className="text-sm font-semibold text-white">Messages</h2>
        </span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
            unread > 0 ? "bg-primary text-black" : "bg-white/[0.06] text-white/50"
          )}
        >
          {unread > 0 ? unread : leads.length}
        </span>
      </header>

      {latest.length ? (
        <ul className="space-y-2">
          {latest.map((lead) => (
            <li key={lead.id}>
              <Link
                href="/admin/submissions"
                className={cn(
                  HUB_ELEVATED_INSET_CLASS,
                  "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:outline-primary/40"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {lead.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-white/45">
                    {lead.formLabel} · {lead.subject || lead.message}
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-white/35" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl px-3 py-6 text-center">
          <Mail className="mb-2 size-5 text-white/25" />
          <p className="text-xs text-white/40">No form submissions yet.</p>
        </div>
      )}
    </div>
  );
}
