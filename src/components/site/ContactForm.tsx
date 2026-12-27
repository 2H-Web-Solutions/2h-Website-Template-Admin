"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { submitContactForm } from "@/lib/form-submissions";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-12 w-full rounded-xl border-0 bg-[#141414] px-3.5 text-[14px] text-white outline-1 outline-white/[0.1] placeholder:text-white/35 transition-[outline-color] duration-200 focus:outline-primary/70 focus:outline-none";

export function ContactForm({
  formId = "contact",
  formLabel = "Contact",
}: {
  formId?: string;
  formLabel?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await submitContactForm({
        formId,
        formLabel,
        name,
        email,
        phone,
        message,
        company,
        subject: formLabel,
      });
      setDone(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not send your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-white/[0.1] bg-[#1a1a1a] px-6 py-8 text-center">
        <p className="text-lg font-semibold text-white">Message sent</p>
        <p className="mt-2 text-sm text-white/55">
          Thanks — we received your note and will get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-5 text-sm font-medium text-primary hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-left">
          <span className="block text-[13px] font-medium text-white/70">Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className={fieldClass}
            placeholder="Your name"
          />
        </label>
        <label className="space-y-1.5 text-left">
          <span className="block text-[13px] font-medium text-white/70">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={fieldClass}
            placeholder="you@email.com"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-left">
        <span className="block text-[13px] font-medium text-white/70">
          Phone <span className="text-white/35">(optional)</span>
        </span>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
          className={fieldClass}
          placeholder="+1 555 000 0000"
        />
      </label>

      <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        Company
        <input
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </label>

      <label className="block space-y-1.5 text-left">
        <span className="block text-[13px] font-medium text-white/70">Message</span>
        <textarea
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className={cn(
            fieldClass,
            "h-auto min-h-[8.5rem] resize-y py-3"
          )}
          placeholder="How can we help?"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-black shadow-[0_12px_28px_-10px_rgba(198,245,50,0.85)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="size-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}
