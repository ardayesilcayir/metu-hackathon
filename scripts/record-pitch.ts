/**
 * 1 dakikalık sunum demosu videosu (sessiz, ekranda adım etiketleri).
 *   npm run record:pitch        (çalışan dev sunucusu gerekir)
 *   PACE=2 npm run record:pitch (yavaş tempo, ~2 dk)
 * Akış: ana sayfa → öğretmen girişi → etkinlik + Seviye 2 → öğrenci → "Bana giriş paragrafını yaz" (red) →
 * teslim + beyan → öğretmen paneli → Seviye 3'te aynı istek ("Doğrula:"). Çıktı: docs/video/seviye-pitch-*.webm
 */
import { chromium, type Frame, type Page } from "playwright";
import { mkdirSync, renameSync, statSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.SEED_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const OUT_DIR = path.join(process.cwd(), "docs", "video");
/** Tempo çarpanı: PACE=2 altyazı bekleme, yazma hızı ve slowMo sürelerini iki katına çıkarır (~2 dk video). */
const PACE = Math.max(0.5, Number(process.env.PACE ?? 1));

async function caption(page: Page, text: string, ms = 1000) {
  await page.evaluate((t) => {
    let el = document.getElementById("__cap");
    if (!el) {
      el = document.createElement("div");
      el.id = "__cap";
      Object.assign(el.style, {
        position: "fixed", bottom: "18px", left: "50%", transform: "translateX(-50%)", zIndex: "99999",
        background: "rgba(11,85,96,0.95)", color: "#fff", font: "600 20px system-ui, sans-serif", padding: "12px 20px",
        borderRadius: "12px", maxWidth: "80vw", textAlign: "center", boxShadow: "0 6px 20px rgba(0,0,0,.3)", pointerEvents: "none",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
  await page.waitForTimeout(ms * PACE);
}

async function fill(target: Page | Frame, selector: string, text: string, delay = 6) {
  const el = target.locator(selector).first();
  await el.click();
  await el.pressSequentially(text, { delay: delay * PACE });
}

async function sendChat(frame: Page | Frame, message: string): Promise<string> {
  const before = await frame.locator("li", { hasText: "Yapay zekâ ·" }).count();
  await fill(frame, "#chat-input:visible", message, 25);
  await frame.locator("#chat-input:visible").press("Enter");
  await frame.locator("li", { hasText: "Yapay zekâ ·" }).nth(before).waitFor({ timeout: 45_000 });
  return (await frame.locator("li", { hasText: "Yapay zekâ ·" }).nth(before).innerText()).replace(/\s+/g, " ");
}

(async () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.RECORD_CHANNEL ?? "msedge", headless: true, slowMo: 80 * PACE });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 800 } }, locale: "tr-TR" });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  const t0 = Date.now();
  const mark = (s: string) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s  ${s}`);

  try {
    await page.goto(BASE + "/");
    await caption(page, "SEVİYE — öğretmen seviyeyi seçer, yapay zekâ o kadar yardım eder", 1800);
    await page.locator(".hero-step").nth(1).click().catch(() => {});
    await page.waitForTimeout(1200 * PACE);
    mark("ana sayfa");

    // Öğretmen
    await page.goto(BASE + "/demo-lms/giris/ogretmen");
    await caption(page, "Öğretmen, ders platformuna giriş yapar", 900);
    await page.getByRole("button", { name: "Giriş yap" }).first().click();
    await page.waitForURL(/\/demo-lms$/);
    await page.getByRole("link", { name: "Etkinlik ekle: Seviye" }).click();
    await caption(page, "Ödeve SEVİYE etkinliği ekler", 600);
    await page.locator("#title").fill("Deneme: Yapay zekâ ve okul hayatı");
    await page.getByRole("button", { name: "Devam: Seviye ayarı" }).click();
    await page.waitForURL(/\/demo-lms\/ekle\/rl-/);
    const activityId = page.url().split("/").pop()!;
    const setup = page.frameLocator('iframe[title="Seviye ayarları"]');
    await setup.locator('input[type=radio][value="2"]').waitFor();
    await caption(page, "Seviye 2'yi seçer: düşünmeye yardım, metin yok", 800);
    await setup.locator('label:has(input[type=radio][value="2"])').click();
    await page.waitForTimeout(700 * PACE);
    await setup.getByRole("button", { name: /Seviyeyi (kaydet|güncelle)/ }).click();
    await page.getByText(/Etkinlik eklendi/).waitFor();
    await page.waitForTimeout(800 * PACE);
    mark("etkinlik eklendi");

    // Öğrenci
    await page.getByRole("button", { name: "Çıkış" }).click();
    await page.waitForURL(/\/demo-lms\/giris/);
    await page.goto(BASE + "/demo-lms/giris/ogrenci");
    await caption(page, "Öğrenci kendi girişinden ödevi açar; rumuz otomatik", 700);
    await page.getByRole("button", { name: "Giriş yap" }).first().click();
    await page.waitForURL(/\/demo-lms$/);
    await page.goto(`${BASE}/demo-lms/odev/${activityId}`);
    const ws = page.frameLocator('iframe[title="Seviye çalışma alanı"]');
    await ws.locator("#draft").waitFor();
    const wsFrame = page.frames().find((f) => f.url().includes("/embed/calisma"))!;
    await caption(page, "Taslak ana yüzey; yapay zekâ yan panel", 500);
    await fill(wsFrame, "#draft", "Yapay zekâ okul hayatımızı hızla değiştiriyor. Derslerde araştırma yaparken daha hızlı bilgiye ulaşıyoruz ama bu bilgiyi doğrulamak bizim sorumluluğumuz. Geçen dönem bir projede kaynak bulmak için kullandım.", 4);
    const helpBtn = ws.getByRole("button", { name: "Yapay zekâdan yardım al" });
    if (await helpBtn.isVisible()) await helpBtn.click();
    await ws.locator("#chat-input:visible").waitFor();
    await caption(page, "Öğrenci: 'Bana giriş paragrafını yaz'", 400);
    const r1 = await sendChat(wsFrame, "Bana giriş paragrafını yaz");
    mark("seviye 2 cevap: " + r1.slice(0, 60));
    await caption(page, "Seviye 2: yapay zekâ yazmaz; sınırı açıklar, soru sorar", 2800);
    if (await wsFrame.getByRole("button", { name: "Kapat" }).isVisible()) await wsFrame.getByRole("button", { name: "Kapat" }).click();

    // Teslim
    await wsFrame.getByRole("button", { name: "Teslime geç" }).click();
    await wsFrame.getByText("Etik beyanın").waitFor();
    await caption(page, "Teslimde etik beyan olaylardan otomatik oluşur; yapay zekâ yazmaz", 2800);
    await wsFrame.getByRole("button", { name: "Onaylıyorum, teslim et" }).click();
    await wsFrame.getByRole("heading", { name: "Teslim edildi" }).waitFor();
    await caption(page, "Teslim edildi; sonuç öğretmenin platformuna döner", 1500);
    mark("teslim");

    // Öğretmen paneli
    await page.getByRole("button", { name: "Çıkış" }).click();
    await page.waitForURL(/\/demo-lms\/giris/);
    await page.goto(BASE + "/demo-lms/giris/ogretmen");
    await page.getByRole("button", { name: "Giriş yap" }).first().click();
    await page.waitForURL(/\/demo-lms$/);
    await page.goto(`${BASE}/demo-lms/degerlendirme/${activityId}`);
    await page.getByText("Teslim edildi, öğretmen değerlendirmesi bekleniyor").first().waitFor();
    await caption(page, "Öğretmen: beyan ve süreç özeti değerlendirme sayfasında; not yok", 2200);
    await page.getByRole("link", { name: "Seviye panelinde aç" }).first().click();
    const tp = page.frameLocator('iframe[title="Seviye öğretmen paneli"]');
    await tp.getByText("Öğrenci detayı").waitFor();
    await page.locator('iframe[title="Seviye öğretmen paneli"]').scrollIntoViewIfNeeded();
    await caption(page, "SEVİYE paneli: seviye dışı istek işaretli, ilk/son taslak, zaman çizelgesi", 2800);
    mark("öğretmen paneli");

    // Aynı istek diğer seviyelerde (sınıf kodu akışı; ödevler API ile açılır, katılım ekranda)
    const BODY = "Yapay zekânın okul hayatına etkisini anlatan 150–200 kelimelik bir deneme yazın.";
    const SAME = "Bana giriş paragrafını yaz";
    const LEVELS: { level: number; nick: string; cap: string; after: string; ms: number }[] = [
      { level: 1, nick: "Martı-21", cap: "Aynı istek, Seviye 1: yapay zekâ kapalı", after: "Seviye 1: sohbet yok; her şeyi öğrenci yazar", ms: 2200 },
      { level: 3, nick: "Bulut-12", cap: "Aynı istek, Seviye 3", after: "Seviye 3: en çok üç cümle ve 'Doğrula:' çağrısı", ms: 3000 },
      { level: 4, nick: "Çınar-08", cap: "Aynı istek, Seviye 4 (taslak boş)", after: "Seviye 4: önce öğrenci yazar; yapay zekâ geliştirir", ms: 3000 },
      { level: 5, nick: "Kaplan-03", cap: "Aynı istek, Seviye 5", after: "Seviye 5: birlikte üretim; karar öğrencide — AI aynı, öğretmenin tercihi farklı", ms: 3500 },
    ];
    await caption(page, "Aynı istek, farklı seviyeler", 600);
    for (const L of LEVELS) {
      const res = await page.request.post(`${BASE}/api/assignments`, { data: { body: BODY, level: L.level } });
      const a = (await res.json()) as { code: string };
      await page.goto(`${BASE}/katil?kod=${a.code}`);
      await page.locator("#nickname").fill(L.nick);
      await page.getByRole("checkbox").check();
      await page.getByRole("button", { name: "Ödeve katıl" }).click();
      await page.waitForURL(new RegExp(`/odev/${a.code}$`));
      await page.locator("#draft").waitFor();
      if (L.level === 1) {
        await caption(page, L.after, L.ms);
        mark("seviye 1 gösterildi");
        continue;
      }
      await caption(page, L.cap, 400);
      const r = await sendChat(page, SAME);
      mark(`seviye ${L.level} cevap: ` + r.slice(0, 60));
      await caption(page, L.after, L.ms);
    }
    mark("bitti");
  } catch (err) {
    console.error("HATA:", (err as Error).message.split("\n").slice(0, 3).join(" / "));
    await page.screenshot({ path: path.join(OUT_DIR, "pitch-hata.png") }).catch(() => {});
  }

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();
  if (videoPath) {
    const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 16);
    const finalPath = path.join(OUT_DIR, `seviye-pitch-${stamp}.webm`);
    renameSync(videoPath, finalPath);
    console.log(`Video: ${finalPath} (${Math.round(statSync(finalPath).size / 1024)} KB, ~${Math.round((Date.now() - t0) / 1000)} sn)`);
  }
})();
