import { wordCount } from "./declaration";

/**
 * "Anlamlı" revizyon: her 1,5 saniyelik otomatik kayıt değil; kelime sayısı en az 5 değişmiş
 * veya metin en az 40 karakter farklılaşmış olmalı. Böylece beyan ve öğretmen detayındaki
 * "yaklaşık N kez değiştirdi" sayısı şişmez.
 */
export function isMeaningfulRevision(prev: string, next: string): boolean {
  if (prev === next) return false;
  if (!prev.trim()) return next.trim().length > 0;
  if (Math.abs(wordCount(prev) - wordCount(next)) >= 5) return true;
  return Math.abs(prev.length - next.length) >= 40;
}
