"use client";

/**
 * Gömülü (iframe) ekranlar için istemci tarafı anahtar yönetimi.
 * Anahtar URL'den (?key=) alınır, sessionStorage'da tutulur, API çağrılarına
 * `Authorization: Bearer` başlığı olarak eklenir. Çerez kullanılmaz.
 *
 * Aynı sekmede birden çok gömülü ekran (öğretmen paneli + öğrenci alanı) aynı
 * origin'i paylaştığından anahtar sayfa yoluna göre ayrı saklanır.
 */
const STORAGE_PREFIX = "seviye_embed_key:";

function slot(): string {
  const p = typeof window === "undefined" ? "" : window.location.pathname;
  return STORAGE_PREFIX + (p.startsWith("/embed/") ? p.split("/").slice(0, 3).join("/") : "/");
}

export function captureEmbedKeyFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const u = new URL(window.location.href);
    const k = u.searchParams.get("key");
    if (k) {
      sessionStorage.setItem(slot(), k);
      u.searchParams.delete("key");
      window.history.replaceState({}, "", u.toString());
      return k;
    }
    return sessionStorage.getItem(slot());
  } catch {
    return null;
  }
}

export function getEmbedKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.location.pathname.startsWith("/embed/") ? sessionStorage.getItem(slot()) : null;
  } catch {
    return null;
  }
}

/** fetch için başlıklar: anahtar varsa Bearer ekler. */
export function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const k = getEmbedKey();
  return k ? { ...extra, authorization: `Bearer ${k}` } : extra;
}
