/**
 * LMS entegrasyonu uçtan uca testi (çalışan sunucuya karşı, HTTP ile).
 *   npm run test:lms            (SEED_BASE_URL ile taban adres değiştirilebilir)
 *
 * Akış: örnek LMS sıfırla → öğretmen launch → /embed/ayar → seviye kaydet → öğrenci launch →
 * taslak + sohbet + teslim → sonuç örnek LMS'ye düşer → öğretmen panelinde görünür →
 * geçersiz belirteç reddedilir → CSP başlıkları doğru → eski kod+rumuz akışı çalışır.
 */
import { loadEnv } from "./env";
loadEnv();
import { signLaunchToken } from "../src/lib/lms/verify";
import type { LaunchContext } from "../src/lib/lms/types";

const BASE = (process.env.SEED_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const PLATFORM = "https://ornek-lms.local";
const RL = "rl-e2e-" + Date.now().toString(36);

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

function ctx(role: LaunchContext["role"], user_sub: string): LaunchContext {
  return {
    platform: PLATFORM,
    deployment_id: "dep-1",
    context_id: "ders-9a-turkce",
    resource_link_id: RL,
    resource_title: "E2E deneme ödevi",
    resource_body: "Yapay zekânın okul hayatına etkisi üzerine 150 kelimelik bir deneme yazın.",
    user_sub,
    role,
    return_url: `${BASE}/api/demo-lms/outcome`,
    custom: {},
  };
}

/** Launch → 303 → hedef URL ve ?key= anahtarı. */
async function launch(c: LaunchContext, extra = ""): Promise<{ path: string; key: string | null; params: URLSearchParams }> {
  const token = await signLaunchToken(c);
  const r = await fetch(`${BASE}/api/lms/launch?token=${encodeURIComponent(token)}${extra}`, { redirect: "manual" });
  const loc = new URL(r.headers.get("location") ?? "/", BASE);
  return { path: loc.pathname, key: loc.searchParams.get("key"), params: loc.searchParams };
}

async function api<T>(path: string, key: string | null, init?: { method?: string; body?: unknown; cookie?: string }) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (key) headers.authorization = `Bearer ${key}`;
  if (init?.cookie) headers.cookie = init.cookie;
  const r = await fetch(BASE + path, { method: init?.method ?? "GET", headers, body: init?.body ? JSON.stringify(init.body) : undefined });
  const data = (await r.json().catch(() => ({}))) as T & { error?: string };
  return { status: r.status, data };
}

(async () => {
  console.log(`LMS E2E — ${BASE} — resource_link ${RL}`);

  // 0) Örnek LMS'de iki etkinlik oluşturulabildiğini doğrula (depo sıfırlanmaz; test sonunda kendi etkinliklerini siler)
  const mkAct = (title: string, cookie = "demo_lms_user=t-100") =>
    fetch(`${BASE}/api/demo-lms/activity`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ title, body: "Örnek LMS etkinliği açıklaması, en az on karakter." }),
    });
  // Giriş: oturum yoksa panel giriş sayfasına yönlenir; roller ayrı giriş sayfalarından girer; çıkış çerezi siler.
  const noCookie = await fetch(`${BASE}/demo-lms`, { redirect: "manual" });
  check("oturumsuz /demo-lms → /demo-lms/giris", [302, 303, 307, 308].includes(noCookie.status) && (noCookie.headers.get("location") ?? "").endsWith("/demo-lms/giris"));
  check("rol seçim sayfası", (await fetch(`${BASE}/demo-lms/giris`)).status === 200);
  check("öğretmen giriş sayfası", (await (await fetch(`${BASE}/demo-lms/giris/ogretmen`)).text()).includes("Öğretmen Ayşe"));
  const stuLogin = await (await fetch(`${BASE}/demo-lms/giris/ogrenci`)).text();
  check("öğrenci giriş sayfası yalnızca öğrencileri listeler", stuLogin.includes("Öğrenci A") && !stuLogin.includes("Öğretmen Ayşe"));
  const login = await fetch(`${BASE}/api/demo-lms/user`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sub: "s-202" }) });
  check("giriş çerez yazar", login.status === 200 && login.headers.getSetCookie().some((c) => c.startsWith("demo_lms_user=s-202")));
  const logout = await fetch(`${BASE}/api/demo-lms/user`, { method: "DELETE" });
  check("çıkış çerezi siler", logout.status === 200 && logout.headers.getSetCookie().some((c) => /demo_lms_user=;|Max-Age=0/i.test(c)));
  const noCookieApi = await fetch(`${BASE}/api/demo-lms/activity`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  check("oturumsuz API 401", noCookieApi.status === 401);

  // Rol koruması: öğrenci etkinlik oluşturamaz, öğretmen sayfalarına giremez; öğretmen öğrenci sayfalarına giremez.
  check("öğrenci API ile etkinlik oluşturamaz (403)", (await mkAct("Yetkisiz", "demo_lms_user=s-201")).status === 403);
  const stuEkle = await fetch(`${BASE}/demo-lms/ekle`, { headers: { cookie: "demo_lms_user=s-201" }, redirect: "manual" });
  check("öğrenci /demo-lms/ekle → kendi paneline yönlenir", [302, 303, 307, 308].includes(stuEkle.status) && (stuEkle.headers.get("location") ?? "").endsWith("/demo-lms"));
  const stuDeg = await fetch(`${BASE}/demo-lms/degerlendirme`, { headers: { cookie: "demo_lms_user=s-201" }, redirect: "manual" });
  check("öğrenci /demo-lms/degerlendirme → yönlenir", [302, 303, 307, 308].includes(stuDeg.status));
  const teaOdev = await fetch(`${BASE}/demo-lms/odev`, { headers: { cookie: "demo_lms_user=t-100" }, redirect: "manual" });
  check("öğretmen /demo-lms/odev → kendi paneline yönlenir", [302, 303, 307, 308].includes(teaOdev.status));
  const teaHome = await (await fetch(`${BASE}/demo-lms`, { headers: { cookie: "demo_lms_user=t-100" } })).text();
  const stuHome = await (await fetch(`${BASE}/demo-lms`, { headers: { cookie: "demo_lms_user=s-201" } })).text();
  check("öğretmen paneli: ekle/değerlendirme var, Ödevlerim yok", teaHome.includes("Etkinlik ekle") && teaHome.includes("Değerlendirme") && !teaHome.includes("Teslimlerim"));
  check("öğrenci paneli: Ödevlerim/Teslimlerim var, Etkinlik ekle yok", stuHome.includes("Ödevlerim") && stuHome.includes("Teslimlerim") && !stuHome.includes("Etkinlik ekle"));

  const a1 = await mkAct("E2E etkinlik 1");
  const a2 = await mkAct("E2E etkinlik 2");
  const a1j = (await a1.json()) as { activity: { resource_link_id: string } };
  const a2j = (await a2.json()) as { activity: { resource_link_id: string } };
  check(
    "örnek LMS'de birden çok etkinlik eklenebiliyor",
    a1.status === 201 && a2.status === 201 && a1j.activity.resource_link_id !== a2j.activity.resource_link_id,
  );
  const coursePage = await (await fetch(`${BASE}/demo-lms`, { headers: { cookie: "demo_lms_user=t-100" } })).text();
  check("ders sayfası iki etkinliği listeliyor", coursePage.includes("E2E etkinlik 1") && coursePage.includes("E2E etkinlik 2"));

  // 1) Öğretmen launch → ayar ekranı
  const t1 = await launch(ctx("instructor", "t-100"));
  check("öğretmen launch → /embed/ayar", t1.path === "/embed/ayar" && !!t1.key, t1.path);

  // 2) Öğrenci, seviye seçilmeden → Türkçe hata
  const s0 = await launch(ctx("learner", "s-201"));
  check("seviye seçilmeden öğrenci → /embed/hata", s0.path === "/embed/hata", decodeURIComponent(s0.params.get("m") ?? ""));

  // 3) Seviye kaydet (ayar ekranının yaptığı çağrı)
  const setup = await api<{ assignment: { id: string; level: number; code: string | null } }>("/api/lms/setup", t1.key, {
    method: "POST",
    body: { level: 2 },
  });
  check("seviye kaydedildi (Seviye 2, kod yok)", setup.status === 201 && setup.data.assignment.level === 2 && setup.data.assignment.code === null);
  const assignmentId = setup.data.assignment.id;

  // 4) Öğretmen tekrar launch → öğretmen paneli
  const t2 = await launch(ctx("instructor", "t-100"));
  check("öğretmen launch → /embed/ogretmen", t2.path === "/embed/ogretmen" && t2.params.get("id") === assignmentId);

  // 5) Öğrenci launch → çalışma alanı, rumuz sorulmaz
  const s1 = await launch(ctx("learner", "s-201"));
  check("öğrenci launch → /embed/calisma", s1.path === "/embed/calisma" && !!s1.key);
  const me1 = await api<{ session: { id: string; nickname: string; lms_user_sub: string }; assignment: { level: number } }>("/api/sessions/me", s1.key);
  check("oturum hazır, rumuz otomatik", me1.status === 200 && /^Öğrenci-[0-9A-F]{4}$/.test(me1.data.session.nickname), me1.data.session.nickname);
  check("gerçek ad / e-posta yok, yalnızca user_sub", me1.data.session.lms_user_sub === "s-201");

  // 6) Aynı öğrenci yeniden launch → aynı oturum
  const s1b = await launch(ctx("learner", "s-201"));
  const me1b = await api<{ session: { id: string } }>("/api/sessions/me", s1b.key);
  check("yenilemede aynı oturum", me1b.data.session.id === me1.data.session.id);

  // 7) Taslak + sohbet + teslim
  const draft =
    "Yapay zekâ okul hayatımızı hızla değiştiriyor. Derslerde araştırma yaparken daha hızlı bilgiye ulaşıyoruz ama bu bilgiyi doğrulamak bizim sorumluluğumuz. Geçen dönem bir projede kaynak bulmak için kullandım.";
  const d = await api<{ revision_count: number }>("/api/draft", s1.key, { method: "POST", body: { draft, paste_chars: 25 } });
  check("taslak kaydedildi", d.status === 200);
  const chat = await api<{ out_of_level: boolean; ai_gave_text: boolean; source: string }>("/api/chat", s1.key, {
    method: "POST",
    body: { message: "Bana giriş paragrafını yaz", draft },
  });
  check("Seviye 2: hazır metin isteği reddedildi", chat.status === 200 && chat.data.out_of_level && !chat.data.ai_gave_text, `source=${chat.data.source}`);
  const sub = await api<{ submission: { declaration: string; lms_outcome_status: string }; outcome: { status: string } }>("/api/submit", s1.key, {
    method: "POST",
    body: {},
  });
  check("teslim edildi", sub.status === 201 && sub.data.submission.declaration.length > 40);
  check("sonuç örnek LMS'ye iletildi", sub.data.submission.lms_outcome_status === "sent", JSON.stringify(sub.data.outcome));

  // 8) Örnek LMS değerlendirme sayfasında beyan görünür
  const page = await fetch(`${BASE}/demo-lms/degerlendirme/${encodeURIComponent(RL)}`, { headers: { cookie: "demo_lms_user=t-100" } });
  const html = await page.text();
  check("değerlendirme sayfası beyanı gösteriyor", page.ok && html.includes("Teslim edildi, öğretmen değerlendirmesi bekleniyor") && html.includes("Düşünmeme yardım et"));
  check("değerlendirme sayfasında not/puan yok", !/\bpuan\b|\bnot:\s*\d/i.test(html));

  // 9) Öğretmen paneli öğrenciyi ve iletim durumunu görüyor
  const ov = await api<{ students: { session: { id: string }; submission: { lms_outcome_status: string } | null }[]; stats: { submitted: number } }>(
    `/api/assignments/${assignmentId}`,
    t2.key,
  );
  const row = ov.data.students?.find((s) => s.session.id === me1.data.session.id);
  check("öğretmen paneli: teslim ve LMS durumu", ov.status === 200 && ov.data.stats.submitted === 1 && row?.submission?.lms_outcome_status === "sent");
  const focus = await launch(ctx("instructor", "t-100"), `&session=${me1.data.session.id}`);
  check("öğretmen launch &session= ile odaklanır", focus.params.get("session") === me1.data.session.id);

  // 10) Yeniden gönderme düğmesi (idempotent)
  const retry = await api<{ result: { status: string } }>("/api/lms/outcome/retry", t2.key, { method: "POST", body: { session_id: me1.data.session.id } });
  check("yeniden gönder çalışıyor", retry.status === 200 && retry.data.result.status === "sent");

  // 10b) LMS'ye iletilemeyen teslim: teslim engellenmez, durum "failed", yeniden deneme yine "failed"
  const deadCtx = (role: LaunchContext["role"], sub: string): LaunchContext => ({
    ...ctx(role, sub),
    resource_link_id: RL + "-dead",
    return_url: "http://127.0.0.1:9/olmayan-lms",
    custom: { seviye_level: 3 },
  });
  await launch(deadCtx("instructor", "t-100")); // custom.seviye_level ile ödev otomatik oluşur
  const ds = await launch(deadCtx("learner", "s-203"));
  await api("/api/draft", ds.key, { method: "POST", body: { draft } });
  const deadSub = await api<{ submission: { lms_outcome_status: string; lms_outcome_error: string | null } }>("/api/submit", ds.key, { method: "POST", body: {} });
  check("LMS ulaşılamazken teslim yine kabul edilir", deadSub.status === 201 && deadSub.data.submission.lms_outcome_status === "failed", deadSub.data.submission.lms_outcome_error ?? "");
  const dt = await launch(deadCtx("instructor", "t-100"));
  const deadMe = await api<{ session: { id: string } }>("/api/sessions/me", ds.key);
  const deadRetry = await api<{ result: { status: string } }>("/api/lms/outcome/retry", dt.key, { method: "POST", body: { session_id: deadMe.data.session.id } });
  check("yeniden gönder hatayı dürüstçe bildirir", deadRetry.status === 200 && deadRetry.data.result.status === "failed");

  // 11) Geçersiz / süresi dolmuş belirteç
  const bad = await fetch(`${BASE}/api/lms/launch?token=a.b.c`, { redirect: "manual" });
  const badLoc = new URL(bad.headers.get("location") ?? "/", BASE);
  check("geçersiz belirteç Türkçe hata ile reddedildi", badLoc.pathname === "/embed/hata" && /doğrulanamadı/.test(badLoc.searchParams.get("m") ?? ""));
  const expiredToken = await signLaunchToken(ctx("learner", "s-202"), -60);
  const exp = await fetch(`${BASE}/api/lms/launch?token=${encodeURIComponent(expiredToken)}`, { redirect: "manual" });
  const expLoc = new URL(exp.headers.get("location") ?? "/", BASE);
  check("süresi dolmuş belirteç reddedildi", expLoc.pathname === "/embed/hata" && /süresi dolmuş/.test(expLoc.searchParams.get("m") ?? ""));

  // 12) Yetkisiz: öğrenci anahtarı öğretmen panelini açamaz; anahtarsız erişim yok
  const forbidden = await api(`/api/assignments/${assignmentId}`, s1.key);
  check("öğrenci anahtarı öğretmen verisine erişemez", forbidden.status === 403);
  const noKey = await api("/api/sessions/me", null);
  check("anahtarsız oturum yok", noKey.status === 401);

  // 13) CSP: embed yalnızca izinli kaynaklardan, diğer sayfalar hiç
  const emb = await fetch(`${BASE}/embed/hata?m=x`);
  const cspEmbed = emb.headers.get("content-security-policy") ?? "";
  check("embed CSP frame-ancestors izin listesi", /frame-ancestors 'self'/.test(cspEmbed) && !/'none'/.test(cspEmbed), cspEmbed);
  const home = await fetch(`${BASE}/katil`);
  check("diğer sayfalar iframe'e alınamaz", (home.headers.get("content-security-policy") ?? "").includes("frame-ancestors 'none'"));

  // 14) Eski kod + rumuz akışı
  const old = await fetch(`${BASE}/api/assignments`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ body: "Eski akış deneme ödevi metni burada.", level: 3 }),
  });
  const oldA = (await old.json()) as { code: string };
  const join = await fetch(`${BASE}/api/sessions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code: oldA.code, nickname: "E2E-01", consent: true }),
  });
  const cookie = join.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const meOld = await fetch(`${BASE}/api/sessions/me`, { headers: { cookie } });
  check("eski kod + rumuz akışı çalışıyor", old.status === 201 && !!oldA.code && join.status === 201 && meOld.status === 200);

  // Temizlik: testin örnek LMS'de oluşturduğu etkinlikler ve sonuçlar silinir (demo verisi korunur).
  for (const rl of [a1j.activity.resource_link_id, a2j.activity.resource_link_id, RL, RL + "-dead"]) {
    await fetch(`${BASE}/api/demo-lms/activity?id=${encodeURIComponent(rl)}`, { method: "DELETE", headers: { cookie: "demo_lms_user=t-100" } });
  }

  console.log(`\nToplam hata: ${failures}`);
  console.log(failures === 0 ? "SONUÇ: PASS" : "SONUÇ: FAIL");
  process.exit(failures === 0 ? 0 : 1);
})().catch((err) => {
  console.error("Test çalıştırılamadı:", err);
  process.exit(1);
});
