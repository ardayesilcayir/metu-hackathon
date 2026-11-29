import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * .env dosyasını process.env'e yükler (var olan değişkenleri ezmez).
 * Node 26'da process.loadEnvFile var; yoksa basit bir ayrıştırıcıya düşer.
 * Dosya yoksa sessizce geçer.
 */
export function loadEnv(file = path.join(process.cwd(), ".env")): boolean {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    return false;
  }
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq <= 0) continue;
    const key = t.slice(0, eq).trim().replace(/^export\s+/, "");
    let value = t.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      const hash = value.indexOf(" #");
      if (hash >= 0) value = value.slice(0, hash).trim();
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return true;
}
