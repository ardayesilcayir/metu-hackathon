/**
 * Yerel JSON veritabanını (.data/db.json) siler. Yalnızca yerel adaptör için;
 * SUPABASE_URL tanımlıysa (Supabase kullanılıyorsa) hiçbir şey yapmadan çıkar.
 *
 * Çalıştırma:  npm run db:reset   (= npx tsx scripts/reset-local-db.ts)
 * Not: Çalışan dev sunucusu veriyi bellekte önbellekler; sıfırlamadan sonra sunucuyu yeniden başlat.
 */
import { existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import { loadEnv } from "./env";

loadEnv();

const file = path.join(process.cwd(), ".data", "db.json");

if (process.env.SUPABASE_URL?.trim()) {
  console.error("SUPABASE_URL tanımlı: veritabanı Supabase'de, yerel dosya sıfırlanmadı. (Supabase verisi için SQL kullan.)");
  process.exit(1);
}

let removed = 0;
for (const f of [file, file + ".tmp"]) {
  if (existsSync(f)) {
    unlinkSync(f);
    removed++;
    console.log(`Silindi: ${f}`);
  }
}
if (removed === 0) console.log(`Silinecek dosya yok: ${file}`);
console.log("Yerel veritabanı sıfırlandı. Dev sunucusu çalışıyorsa önbelleği için yeniden başlat (npm run dev).");
