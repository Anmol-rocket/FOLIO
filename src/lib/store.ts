"use client";

import { ProfileSchema, TEMPLATE_IDS, type ParseResponse, type PortfolioDoc, type PortfolioSettings, type Profile, type TemplateId } from "./types";
import { getTemplate } from "@/templates";
import type { AvatarId } from "./avatars";

/**
 * No database: the working portfolio lives in the browser (localStorage).
 * It never leaves the device unless the user explicitly shares or exports it.
 */
const KEY = "folio:doc:v1";

export interface StoredDoc extends PortfolioDoc {
  /** The untouched parser output, so edits can be reset. */
  original: Profile;
}

const PREF_KEY = "folio:preferred-template";
export const PREF_EVENT = "folio:preferred-template";

/** Template the visitor picked on the landing page before uploading (if any). */
export function getPreferredTemplate(): TemplateId | null {
  try {
    const id = window.localStorage.getItem(PREF_KEY);
    return id && (TEMPLATE_IDS as readonly string[]).includes(id) ? (id as TemplateId) : null;
  } catch {
    return null;
  }
}

export function setPreferredTemplate(id: TemplateId | null) {
  try {
    if (id) window.localStorage.setItem(PREF_KEY, id);
    else window.localStorage.removeItem(PREF_KEY);
  } catch {
    /* storage unavailable — preference just won't persist */
  }
  window.dispatchEvent(new CustomEvent(PREF_EVENT, { detail: id }));
}

export function defaultSettings(): PortfolioSettings {
  const id = (typeof window !== "undefined" && getPreferredTemplate()) || "studio";
  return { template: id, accent: getTemplate(id).accents[0], hidden: [] };
}

/** The bundled sample resumes get a matching illustrated portrait. */
const SAMPLE_AVATARS: Record<string, AvatarId> = { "priya-nair-resume.pdf": "earbuds" };

export function docFromParse(res: ParseResponse): StoredDoc {
  const sampleAvatar = SAMPLE_AVATARS[res.meta.fileName];
  return {
    profile: res.profile,
    original: structuredClone(res.profile),
    settings: { ...defaultSettings(), ...(sampleAvatar ? { avatar: sampleAvatar } : {}) },
    meta: res.meta,
    updatedAt: Date.now(),
  };
}

export function loadDoc(): StoredDoc | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredDoc;
    return {
      ...data,
      profile: ProfileSchema.parse(data.profile),
      original: ProfileSchema.parse(data.original ?? data.profile),
      settings: { ...defaultSettings(), ...data.settings },
    };
  } catch {
    return null;
  }
}

export function saveDoc(doc: StoredDoc): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...doc, updatedAt: Date.now() }));
    return true;
  } catch {
    return false; // storage full or disabled (private mode) — the session still works in memory
  }
}

export function clearDoc() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
