"use client";

import { ProfileSchema, type ParseResponse, type PortfolioDoc, type PortfolioSettings, type Profile } from "./types";
import { getTemplate } from "@/templates";

/**
 * No database: the working portfolio lives in the browser (localStorage).
 * It never leaves the device unless the user explicitly shares or exports it.
 */
const KEY = "folio:doc:v1";

export interface StoredDoc extends PortfolioDoc {
  /** The untouched parser output, so edits can be reset. */
  original: Profile;
}

export function defaultSettings(): PortfolioSettings {
  return { template: "studio", accent: getTemplate("studio").accents[0], hidden: [] };
}

export function docFromParse(res: ParseResponse): StoredDoc {
  return {
    profile: res.profile,
    original: structuredClone(res.profile),
    settings: defaultSettings(),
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
