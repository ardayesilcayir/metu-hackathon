# Seviye — çalışma kuralları

Tek gerçek kaynak: `SEVIYE_14_Saat_MVP_PRD.docx` (teknik kapsam, 14 saatlik plan) ve `SEVIYE_Yeni_Urun_PRD.docx`
(ürün tanımı). Metin çıktıları `*.md` olarak yanlarında durur.

## Öncelik sırası (PRD §17)
1. Çalışan uçtan uca akış
2. Seviye kurallarının gerçekten uygulanması
3. Demo güvenilirliği
4. Sade, düşük bilişsel yüklü UI
5. Görsel polish

## Yapma
- Realtime, veli kartı, AI detector, not verme, mikroservis/agent framework/RAG, gerçek auth sistemi.
- "Kopya", "şüpheli", "dürüst değil" gibi hüküm bildiren ifadeler (UI veya beyan).
- Etik beyanı LLM ile üretme; `src/lib/declaration.ts` deterministik kalır.
- API anahtarlarını istemciye sızdırma; `.env` commit etme.
- Kullanıcı istemeden commit/push yapma.

## LMS konumlandırması
Seviye, LMS'nin içinde açılan bir araçtır; LMS işlevi (ders, öğrenci listesi, duyuru, takvim, not defteri) yazılmaz.
`src/lib/lms/verify.ts` tek eşleme noktasıdır; gerçek LTI 1.3'e geçiş yalnızca bu dosyayı değiştirmeli.
LMS'ye not/puan gönderilmez. Yalnızca `user_sub` saklanır; ad/e-posta asla. "LTI sertifikalı" gibi ifadeler kullanılmaz.
`/demo-lms` örnek LMS'dir; gerçek bir ürünün adı/logosu/görünümü taklit edilmez.

## Yapı
- `src/lib/levels.ts` seviye tanımları ve sistem istemleri; `PROMPT_VERSION` her istem değişikliğinde artırılır
- `src/lib/llm.ts` OpenAI çağrısı, bir yeniden deneme, `DEMO_FALLBACK`, `enforceLevel`
- `src/lib/db/*` Repo arayüzü; `local.ts` (JSON) ve `supabase.ts`
- `src/lib/services.ts` öğretmen özeti, teslim
- `src/app/api/*` route handler'lar (`handle()` sarmalayıcısı hataları Türkçe mesaja çevirir)
- `scripts/` seed, seviye ısrar testleri, yerel DB sıfırlama

## Komutlar
`npm run dev`, `npm run test:levels`, `npm run seed`, `npm run db:reset`, `npx tsc --noEmit`, `npm run lint`

## Notlar
- Next.js 16: `params` ve `cookies()` async.
- Windows'ta Node `C:\Program Files\nodejs` altında; Git Bash'te `export PATH="/c/Program Files/nodejs:$PATH"`.
- Dev sunucusu `.claude/launch.json` → `seviye-dev`.
