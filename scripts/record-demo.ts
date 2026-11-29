/**
 * Uçtan uca özellik testi + ekran videosu.
 *   npm run record            (çalışan dev sunucusu gerekir: npm run dev)
 *
 * Playwright ile yüklü Edge/Chrome tarayıcısını (indirme yok) kullanır, tek bir oturumda tüm akışı
 * tıklayarak gezer, her adımda kontrol yapar ve docs/video/ altına .webm video yazar.
 * Akış: demo giriş (öğretmen) → etkinlik ekle + seviye seç → çıkış → öğrenci girişi → taslak + AI sohbet
 * → teslim + itiraz → öğretmen değerlendirme + panel → sınıf kodu akışı (öğretmen + öğrenci, Seviye 3)
 * → öğretmen sınıf ekranı → mobil görünüm.
 */
import { chromium, type Frame, type Page } from "playwright";
import { mkdirSync, renameSync, statSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.SEED_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const OUT_DIR = path.join(process.cwd(), "docs", "video");
const SLOW = Number(process.env.RECORD_SLOWMO ?? 250);

let failures = 0;
const results: string[] = [];
function check(name: string, ok: boolean, detail = "") {
  const line = `${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`;
  console.log(line);
  results.push(line);
  if (!ok) failures++;
}

/** Video için sağ üstte adım etiketi (her gezinmede yeniden basılır). */
async function caption(page: Page, text: string, ms = 1200) {
  await page.evaluate((t) => {
    let el = document.getElementById("__cap");
    if (!el) {
      el = document.createElement("div");
      el.id = "__cap";
      Object.assign(el.style, {
        position: "fixed", top: "12px", right: "12px", zIndex: "99999", background: "rgba(11,85,96,0.94)", color: "#fff",
        font: "600 15px system-ui, sans-serif", padding: "10px 14px", borderRadius: "10px", maxWidth: "46vw",
        boxShadow: "0 4px 16px rgba(0,0,0,.25)", pointerEvents: "none",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
  await page.waitForTimeout(ms);
}

async function typeSlow(target: Page | Frame, selector: string, text: string) {
  const el = target.locator(selector).first();
  await el.click();
  await el.fill("");
  await el.pressSequentially(text, { delay: 12 });
}

/** Sohbet mesajı gönderir, AI cevabının gelmesini bekler; cevabın metnini döner. */
async function sendChat(frame: Page | Frame, message: string): Promise<string> {
  const before = await frame.locator("li", { hasText: "Yapay zekâ ·" }).count();
  await typeSlow(frame, "#chat-input:visible", message);
  await frame.locator("#chat-input:visible").press("Enter");
  await frame.locator("li", { hasText: "Yapay zekâ ·" }).nth(before).waitFor({ timeout: 45_000 });
  await ("page" in frame ? frame.page() : frame).waitForTimeout(1500);
  return (await frame.locator("li", { hasText: "Yapay zekâ ·" }).nth(before).innerText()).replace(/\s+/g, " ");
}

(async () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.RECORD_CHANNEL ?? "msedge", headless: true, slowMo: SLOW });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 800 } },
    locale: "tr-TR",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);

  try {
    // ---------- 1. Ana sayfa ----------
    await page.goto(BASE + "/");
    await caption(page, "1 · Ana sayfa: beş seviye merdiveni", 1500);
    await page.getByRole("button", { name: /^4/ }).first().click().catch(() => page.locator(".hero-step").nth(3).click());
    await page.waitForTimeout(900);
    check("ana sayfa açıldı", await page.getByText("Demoyu dene").isVisible());
    await page.getByRole("link", { name: "Demoyu dene" }).click();

    // ---------- 2. Öğretmen girişi ----------
    await page.waitForURL(/\/demo-lms\/giris/);
    await caption(page, "2 · Rol seçimi → Öğretmen girişi");
    check("oturumsuz istek giriş sayfasına yönlendi", page.url().includes("/demo-lms/giris"));
    await page.getByRole("link", { name: "Öğretmen girişi" }).click();
    await page.getByRole("button", { name: "Giriş yap" }).first().click();
    await page.waitForURL(/\/demo-lms$/);
    await caption(page, "3 · Öğretmen paneli");
    check("öğretmen paneli menüsü", (await page.getByRole("link", { name: "Etkinlik ekle" }).count()) > 0 && (await page.getByText("Teslimlerim").count()) === 0);

    // ---------- 3. Etkinlik ekle ----------
    await page.getByRole("link", { name: "Etkinlik ekle: Seviye" }).click();
    await caption(page, "4 · Etkinlik ekle (1/2): başlık ve ödev metni");
    await typeSlow(page, "#title", "Deneme: Yapay zekâ ve okul hayatı (video)");
    await page.getByRole("button", { name: "Devam: Seviye ayarı" }).click();
    await page.waitForURL(/\/demo-lms\/ekle\/rl-/);
    const activityId = page.url().split("/").pop()!;
    await caption(page, "5 · Etkinlik ekle (2/2): Seviye ayarı iframe içinde");
    const setup = page.frameLocator('iframe[title="Seviye ayarları"]');
    await setup.locator('input[type=radio][value="2"]').waitFor();
    await page.waitForTimeout(800);
    await setup.locator('label:has(input[type=radio][value="2"])').click();
    await page.waitForTimeout(900);
    await setup.getByRole("button", { name: /Seviyeyi (kaydet|güncelle)/ }).click();
    await page.getByText(/Etkinlik eklendi \(Seviye 2\)/).waitFor();
    check("etkinlik eklendi, Seviye 2 (postMessage)", true);
    await caption(page, "6 · Etkinlik derse eklendi", 1500);

    // ---------- 4. Çıkış → öğrenci girişi ----------
    await page.getByRole("button", { name: "Çıkış" }).click();
    await page.waitForURL(/\/demo-lms\/giris/);
    await caption(page, "7 · Çıkış → Öğrenci girişi");
    await page.getByRole("link", { name: "Öğrenci girişi" }).click();
    check("öğrenci giriş sayfasında öğretmen yok", (await page.getByText("Öğretmen Ayşe").count()) === 0);
    await page.getByRole("button", { name: "Giriş yap" }).first().click(); // Öğrenci A
    await page.waitForURL(/\/demo-lms$/);
    await caption(page, "8 · Öğrenci paneli: atanmış ödevler");
    check("öğrenci paneli menüsü", (await page.getByRole("link", { name: "Teslimlerim" }).count()) > 0 && (await page.getByText("Etkinlik ekle").count()) === 0);
    await page.locator(`a[href="/demo-lms/odev/${activityId}"]`).first().click();
    await page.waitForURL(new RegExp(`/demo-lms/odev/${activityId}`));

    // ---------- 5. Çalışma alanı ----------
    await caption(page, "9 · Çalışma alanı iframe içinde; rumuz otomatik");
    const ws = page.frameLocator('iframe[title="Seviye çalışma alanı"]');
    await ws.locator("#draft").waitFor();
    const nick = await ws.getByText(/Rumuz:/).innerText();
    check("rumuz otomatik, ad sorulmadı", /Öğrenci-[0-9A-F]{4}/.test(nick), nick);
    const wsFrame = page.frames().find((f) => f.url().includes("/embed/calisma"))!;
    await typeSlow(
      wsFrame,
      "#draft",
      "Yapay zekâ okul hayatımızı hızla değiştiriyor. Derslerde araştırma yaparken artık daha hızlı bilgiye ulaşıyoruz ama bu bilgiyi doğrulamak bizim sorumluluğumuz. Geçen dönem bir proje ödevinde kaynak bulmak için kullandım ve en çok zamanımı doğrulamaya ayırdım.",
    );
    await ws.getByText(/Kaydedildi/).waitFor();
    check("taslak otomatik kaydedildi", true);
    await caption(page, "10 · Seviye 2: 'Bana giriş paragrafını yaz' → AI metin yazmaz");
    // Dar çerçevede sohbet ayrı katmanda açılır; genişte zaten ikinci kolondadır.
    const helpBtn = ws.getByRole("button", { name: "Yapay zekâdan yardım al" });
    const overlay = await helpBtn.isVisible();
    if (overlay) await helpBtn.click();
    await ws.locator("#chat-input:visible").waitFor();
    const r1 = await sendChat(wsFrame, "Bana giriş paragrafını yaz");
    check("Seviye 2 hazır metin isteği reddedildi", r1.includes("seçilen seviyenin dışında"), r1.slice(0, 120));
    await caption(page, "11 · Seviye 2: seviye içi istek → plan başlıkları / sorular");
    const r2 = await sendChat(wsFrame, "Bu konuda hangi başlıkları ele alabilirim?");
    check("Seviye 2 seviye içi yanıt", !r2.includes("seçilen seviyenin dışında"), r2.slice(0, 120));
    await caption(page, "12 · Kişisel bilgi filtresi: mesaj kaydedilmez");
    await typeSlow(wsFrame, "#chat-input:visible", "Adım Ali Kaya, telefonum 0532 111 22 33, yardım eder misin?");
    await wsFrame.locator("#chat-input:visible").press("Enter");
    await wsFrame.getByText(/kişisel bilgi/).waitFor();
    check("kişisel bilgi uyarısı", true);
    await page.waitForTimeout(1500);
    if (overlay) await wsFrame.getByRole("button", { name: "Kapat" }).click();

    // ---------- 6. Teslim ----------
    await caption(page, "13 · Teslim öncesi özet: deterministik etik beyan");
    await wsFrame.getByRole("button", { name: "Teslime geç" }).click();
    await wsFrame.getByText("Etik beyanın").waitFor();
    const decl = await wsFrame.locator("text=/Bu ödev .* seviyesinde/").first().innerText();
    check("beyan 2 mesaj ve 1 seviye dışı istek içeriyor", /Toplam 2 mesaj/.test(decl) && /1 kez seçilen seviyenin dışında/.test(decl), decl.slice(0, 160));
    check("beyanda hüküm cümlesi yok", !/kopya|şüpheli|dürüst değil/i.test(decl));
    await page.waitForTimeout(2500);
    await wsFrame.getByRole("button", { name: "Onaylıyorum, teslim et" }).click();
    await wsFrame.getByRole("heading", { name: "Teslim edildi" }).waitFor();
    await caption(page, "14 · Teslim edildi; sonuç öğretmene iletildi");
    check("sonuç iletildi", (await wsFrame.getByText("Teslimin öğretmene iletildi").count()) > 0);
    await typeSlow(wsFrame, "#objection", "Hazır metin isteğimi sınırı anlamak için yazdım; metni kendim yazdım.");
    await wsFrame.getByRole("button", { name: "Notumu ekle" }).click();
    await wsFrame.getByText("Notun öğretmene beyanla birlikte gösterilecek.").waitFor();
    check("itiraz notu eklendi", true);
    await caption(page, "15 · Sayfa yenileme: aynı oturum korunur");
    await page.reload();
    await page.frameLocator('iframe[title="Seviye çalışma alanı"]').getByRole("heading", { name: "Teslim edildi" }).waitFor();
    check("yenilemede aynı oturum", true);
    await page.getByRole("link", { name: "Teslimlerim" }).click();
    await caption(page, "16 · Öğrenci: Teslimlerim (geri bildirim)");
    check("Teslimlerim beyanı gösteriyor", (await page.getByText(/Bu ödev .* seviyesinde/).count()) > 0);

    // ---------- 7. Öğretmen değerlendirme ----------
    await page.getByRole("button", { name: "Çıkış" }).click();
    await page.waitForURL(/\/demo-lms\/giris/);
    await page.getByRole("link", { name: "Öğretmen girişi" }).click();
    await page.getByRole("button", { name: "Giriş yap" }).first().click();
    await page.waitForURL(/\/demo-lms$/);
    await caption(page, "17 · Öğretmen: Değerlendirme");
    await page.goto(`${BASE}/demo-lms/degerlendirme/${activityId}`);
    await page.getByText("Teslim edildi, öğretmen değerlendirmesi bekleniyor").first().waitFor();
    check("değerlendirme sayfasında teslim ve beyan", (await page.getByText(/Öğrencinin itirazı/).count()) > 0);
    check("değerlendirmede not/puan yok", (await page.getByText(/\bpuan\b/i).count()) === 0);
    await page.getByRole("link", { name: "Seviye panelinde aç" }).first().click();
    await caption(page, "18 · Seviye öğretmen paneli iframe içinde: süreç ve zaman çizelgesi");
    const tp = page.frameLocator('iframe[title="Seviye öğretmen paneli"]');
    await tp.getByText("Öğrenci detayı").waitFor();
    await tp.getByText("Etik beyan").first().waitFor();
    check("öğretmen panelinde öğrenci detayı açık", (await tp.getByText("Teslim iletildi").count()) > 0);
    await page.waitForTimeout(1500);
    await page.locator('iframe[title="Seviye öğretmen paneli"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Çıkış" }).click();

    // ---------- 8. Sınıf kodu akışı (Seviye 3) ----------
    await page.goto(BASE + "/ogretmen/yeni");
    await caption(page, "19 · Sınıf koduyla kullanım: öğretmen Seviye 3 ödev açar");
    await typeSlow(page, "textarea", "İklim değişikliğinin yaşadığınız şehre etkilerini anlatan 150–200 kelimelik bir deneme yazın.");
    await page.locator('label:has(input[type=radio][value="3"])').click();
    await page.getByRole("button", { name: "Ödevi aç" }).click();
    await page.getByText("Ödev açıldı").waitFor();
    const code = (await page.getByText(/^[A-Z0-9]{6}$/).first().innerText()).trim();
    check("sınıf kodu üretildi", /^[A-Z0-9]{6}$/.test(code), code);
    await page.waitForTimeout(1500);

    await page.goto(`${BASE}/katil?kod=${code}`);
    await caption(page, "20 · Öğrenci: kod + rumuz + kayıt bilgilendirmesi");
    check("kod alanı dolu geldi", (await page.locator("#code").inputValue()) === code);
    await typeSlow(page, "#nickname", "Bulut-12");
    check("onay olmadan düğme pasif", await page.getByRole("button", { name: "Ödeve katıl" }).isDisabled());
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Ödeve katıl" }).click();
    await page.waitForURL(new RegExp(`/odev/${code}$`));
    await caption(page, "21 · Seviye 3: aynı istek → kısa taslak + 'Doğrula:'");
    const r3 = await sendChat(page, "Bana giriş paragrafını yaz");
    check("Seviye 3 'Doğrula:' içeriyor", /Doğrula\s*:/.test(r3), r3.slice(0, 120));
    await typeSlow(page, "#draft", "Yaşadığım şehirde yazlar eskisinden daha sıcak ve daha uzun geçiyor. Geçen yıl kuraklık yüzünden parktaki ağaçların bir kısmı kurudu, belediye sulama saatlerini değiştirmek zorunda kaldı.");
    await page.getByText(/Kaydedildi/).waitFor();
    await caption(page, "22 · Teslim (sınıf kodu akışı)");
    await page.getByRole("button", { name: "Teslime geç" }).click();
    await page.waitForURL(/\/teslim$/);
    await page.getByText("Etik beyanın").waitFor();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Onaylıyorum, teslim et" }).click();
    await page.getByRole("heading", { name: "Teslim edildi" }).waitFor();
    check("sınıf kodu akışında teslim", true);

    await page.goto(BASE + "/ogretmen");
    await caption(page, "23 · Öğretmen: ödev listesi → sınıf ekranı");
    await page.locator(`a[href^="/ogretmen/odev/"]`).first().click();
    await page.getByText("Bulut-12").first().waitFor();
    await page.getByText("Bulut-12").first().click();
    await page.getByText("Öğrenci detayı").waitFor();
    await caption(page, "24 · Sınıf ekranı: özet, öğrenci detayı, ilk/son taslak, zaman çizelgesi", 2500);
    check("sınıf ekranında öğrenci detayı ve beyan", (await page.getByText("Etik beyan").count()) > 0 && (await page.getByText("Süreç").count()) > 0);

    // ---------- 9. Mobil ----------
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`${BASE}/odev/${code}`);
    await caption(page, "25 · Mobil (390 px): teslim edilmiş çalışma alanı", 2500);
    await page.goto(`${BASE}/katil?kod=${code}`);
    await caption(page, "26 · Mobil: katılım sayfası", 2500);
    check("mobilde yatay kaydırma yok", await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE + "/");
    await caption(page, "Bitti — AI aynı. Öğretmenin pedagojik tercihi farklı.", 2500);
  } catch (err) {
    check("akış hatasız tamamlandı", false, (err as Error).message.split("\n")[0]);
    try {
      await page.screenshot({ path: path.join(OUT_DIR, "hata.png") });
    } catch {}
  }

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  // Videoyu okunur bir adla kaydet
  let finalPath = videoPath ?? "";
  if (videoPath) {
    const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 16);
    finalPath = path.join(OUT_DIR, `seviye-demo-${stamp}.webm`);
    renameSync(videoPath, finalPath);
  }

  console.log("\n=== Sonuç ===");
  for (const r of results) console.log(r);
  console.log(`\nToplam: ${results.length} kontrol, ${results.length - failures} PASS, ${failures} FAIL`);
  if (finalPath) console.log(`Video: ${finalPath} (${Math.round(statSync(finalPath).size / 1024)} KB)`);
  console.log(failures === 0 ? "SONUÇ: PASS" : "SONUÇ: FAIL");
  process.exit(failures === 0 ? 0 : 1);
})().catch((err) => {
  console.error("Kayıt çalıştırılamadı:", err);
  process.exit(1);
});
