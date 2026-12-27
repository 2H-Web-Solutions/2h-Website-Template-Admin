"use client";

import type { LeadStatus, LeadSubmission } from "@/lib/types";

const STORAGE_KEY = "cms_form_submissions";
const CHANGE_EVENT = "cms-form-submissions-changed";

export type FormDefinition = {
  id: string;
  label: string;
};

/** Register every public form here so admin shows a separate inbox per form. */
export const SITE_FORMS: FormDefinition[] = [
  { id: "contact", label: "Contact" },
];

export type ContactFormInput = {
  formId: string;
  formLabel?: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  company?: string;
  fields?: Record<string, string>;
};

function formLabelFor(formId: string, fallback?: string): string {
  return (
    fallback?.trim() ||
    SITE_FORMS.find((form) => form.id === formId)?.label ||
    formId
  );
}

export function normalizeSubmission(
  item: Partial<LeadSubmission> & {
    id?: string;
    name?: string;
    email?: string;
    message?: string;
  }
): LeadSubmission {
  const formId = (item.formId || item.source || "contact").trim() || "contact";
  return {
    id: item.id || `sub-${Date.now()}`,
    formId,
    formLabel: formLabelFor(formId, item.formLabel),
    name: item.name ?? "",
    email: item.email ?? "",
    phone: item.phone ?? "",
    subject: item.subject ?? "",
    message: item.message ?? "",
    source: item.source || formId,
    status:
      item.status === "read" || item.status === "archived" || item.status === "new"
        ? item.status
        : "new",
    createdAt: item.createdAt || new Date().toISOString(),
    fields: item.fields,
  };
}

function readLocal(): LeadSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) =>
      normalizeSubmission(item as Partial<LeadSubmission>)
    );
  } catch {
    return [];
  }
}

function writeLocal(items: LeadSubmission[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function mergeSubmissions(
  seeded: LeadSubmission[],
  local: LeadSubmission[]
): LeadSubmission[] {
  const byId = new Map<string, LeadSubmission>();
  for (const item of [...seeded, ...local].map(normalizeSubmission)) {
    byId.set(item.id, item);
  }
  return [...byId.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function listFormDefinitions(
  submissions: LeadSubmission[]
): FormDefinition[] {
  const extras = submissions
    .filter((item) => !SITE_FORMS.some((form) => form.id === item.formId))
    .map((item) => ({
      id: item.formId,
      label: item.formLabel || item.formId,
    }));
  const uniqueExtras = extras.filter(
    (form, index) => extras.findIndex((item) => item.id === form.id) === index
  );
  return [...SITE_FORMS, ...uniqueExtras];
}

export async function submitContactForm(
  input: ContactFormInput
): Promise<void> {
  if (input.company?.trim()) return;

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const message = input.message.trim();
  if (!name || !email || !message) {
    throw new Error("Name, email, and message are required.");
  }

  const formId = input.formId.trim() || "contact";
  const next: LeadSubmission = normalizeSubmission({
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `sub-${crypto.randomUUID()}`
        : `sub-${Date.now()}`,
    formId,
    formLabel: formLabelFor(formId, input.formLabel),
    name,
    email,
    phone: input.phone?.trim() ?? "",
    subject: input.subject?.trim() ?? "",
    message,
    source: formId,
    status: "new",
    createdAt: new Date().toISOString(),
    fields: input.fields,
  });

  writeLocal([next, ...readLocal()]);
}

export function subscribeSubmissions(
  onData: (items: LeadSubmission[]) => void,
  seeded: LeadSubmission[] = []
): () => void {
  const emit = () => onData(mergeSubmissions(seeded, readLocal()));
  emit();
  window.addEventListener(CHANGE_EVENT, emit);
  window.addEventListener("storage", emit);
  return () => {
    window.removeEventListener(CHANGE_EVENT, emit);
    window.removeEventListener("storage", emit);
  };
}

export async function updateSubmissionStatus(
  id: string,
  status: LeadStatus,
  seeded: LeadSubmission[] = []
): Promise<void> {
  writeLocal(
    mergeSubmissions(seeded, readLocal()).map((item) =>
      item.id === id ? { ...item, status } : item
    )
  );
}

export async function deleteSubmission(
  id: string,
  seeded: LeadSubmission[] = []
): Promise<void> {
  writeLocal(
    mergeSubmissions(seeded, readLocal()).filter((item) => item.id !== id)
  );
}
