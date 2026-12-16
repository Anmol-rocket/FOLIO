import { isAvatarChoice } from "./avatars";
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { ProfileSchema, SECTION_KEYS, TEMPLATE_IDS, type PortfolioSettings, type Profile, type SectionKey, type TemplateId } from "./types";

/**
 * Database-free sharing: the whole portfolio (profile + settings) is compressed
 * into the URL fragment. Fragments are never sent to the server, so the data
 * stays private to whoever holds the link.
 */
interface SharePayload {
  v: 1;
  p: Profile;
  s: PortfolioSettings;
}

export function encodeShare(profile: Profile, settings: PortfolioSettings): string {
  const payload: SharePayload = { v: 1, p: profile, s: settings };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeShare(hash: string): { profile: Profile; settings: PortfolioSettings } | null {
  try {
    const raw = decompressFromEncodedURIComponent(hash.replace(/^#/, ""));
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SharePayload>;
    const profile = ProfileSchema.parse(data.p ?? {});
    const s = data.s ?? ({} as PortfolioSettings);
    const ids: readonly TemplateId[] = TEMPLATE_IDS;
    const settings: PortfolioSettings = {
      template: ids.includes(s.template) ? s.template : "studio",
      accent: typeof s.accent === "string" && /^#[0-9a-f]{3,8}$/i.test(s.accent) ? s.accent : "#0064e0",
      hidden: Array.isArray(s.hidden) ? s.hidden.filter((h): h is SectionKey => (SECTION_KEYS as readonly string[]).includes(h)) : [],
      ...(isAvatarChoice(s.avatar) ? { avatar: s.avatar } : {}),
    };
    return { profile, settings };
  } catch {
    return null;
  }
}
