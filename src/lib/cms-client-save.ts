export type CmsSavePayload = {
  settings?: Record<string, unknown>;
  openingHours?: unknown;
  navigation?: Record<string, unknown>;
};

const SAVE_URL = (process.env.NEXT_PUBLIC_CMS_SAVE_URL ?? "").trim();

export function canSaveCmsLocally(): boolean {
  return Boolean(SAVE_URL);
}

export async function saveCmsPatch(
  payload: CmsSavePayload
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!SAVE_URL) {
    return {
      ok: false,
      error:
        "Saving is available while npm run dev is running. Rebuild the site to publish.",
    };
  }

  try {
    const res = await fetch(SAVE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        error: data.error || "Could not save. Keep npm run dev running.",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not reach the local save server. Keep npm run dev running.",
    };
  }
}
