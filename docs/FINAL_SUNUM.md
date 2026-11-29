# Final sunumu — 3 dakika, 3 slayt (Canva)

Jüri formatı: slayt 1 Problem, slayt 2 Çözüm, slayt 3 Demo videosu (1 dakika). Her slaytın üstünde grup adı.
PowerPoint yok; Canva linkine yükleme son 1 saatte yapılacak. Aşağıdaki metinler Canva'ya doğrudan kopyalanabilir.

> Grup adı: **Kodera** — her üç slaytın sağ üst köşesine küçük yazın. Ürün adı: **SEVİYE**.

---

## Slayt 1 — Problem

**Başlık (büyük):**
Yapay zekâ ödevlere girdi. Öğretmenin pedagojik kontrolü aynı hızda giremedi.

**Üç madde (orta boy):**
- Okullar iki uç arasında sıkıştı: tamamen yasak ya da tamamen serbest.
- "Fikir alabilir, metin yazdıramaz" gibi kurallar sözde kalıyor; öğrenci çalışırken neyin izinli olduğunu kimse uygulamıyor.
- AI dedektörleri sonucu tartıştırıyor, süreci değil: öğretmen öğrencinin AI'ı ne için kullandığını göremiyor.

**Alt satır (küçük):**
Sorun yapay zekânın varlığı değil; hangi rolde olacağına öğretmenin karar verememesi.

**Kanıt satırı (slaytın altında, Canva'da ekli):**
ODTÜ Geliştirme Vakfı Okulları'nın bu yıl yayımladığı yapay zekâ politikası her ödev için kullanım seviyesi, öğrenciden etik beyan ve
süreç değerlendirmesi istiyor. Politika hazır; uygulayacak araç eksik.

**Görsel önerisi:** Sol tarafta kırmızı "YASAK" ve yeşil "SERBEST" iki uç; ortada boş bir alan ve soru işareti. Ya da
bir öğrenci ekranı: solda ödev, sağda sohbet penceresi, üstte "Öğretmen ne görüyor? Hiçbir şey."

---

## Slayt 2 — Çözüm

**Başlık (büyük):**
SEVİYE: Öğretmen seviyeyi seçer, yapay zekâ o kadar yardım eder, süreç görünür kalır.

**Beş seviye (yatay merdiven, soldan sağa koyulaşan renk):**
1. Kendin yap — AI kapalı
2. Düşünmeme yardım et — soru ve plan, metin yok
3. Bilgiyi sorgulamama yardım et — kısa bilgi, "Doğrula:" zorunlu
4. Yazdığımı geliştirmeme yardım et — geri bildirim, önce öğrenci yazar
5. Benimle birlikte üret — birlikte taslak, karar öğrencide

**Nasıl çalışır (üç kutu):**
- **Ödeve eklenir:** Öğretmen, okulun ders platformundaki ödeve SEVİYE'yi etkinlik olarak ekler ve seviyeyi seçer. Yeni platform yok, kod yok.
- **Kural gerçekten uygulanır:** Aynı "Bana giriş paragrafını yaz" isteği Seviye 2'de soruya, 3'te üç cümle + doğrulama çağrısına, 5'te paragrafa dönüşür. Model ne derse desin deterministik koruma katmanı sınırı tutar.
- **Süreç kanıta dönüşür:** Teslimde olaylardan otomatik etik beyan: kaç mesaj, hangi amaçla, kaç seviye dışı istek. Not yok, "kopya" yok, dedektör yok. Öğrenci itiraz notu ekleyebilir.

**Alt satır (küçük):**
AI kullanımını tespit etmiyoruz; izinli kullanımı baştan tanımlı, uygulanabilir ve şeffaf hâle getiriyoruz.

**Görsel (Canva'da ekli):** Slaytın altında 5 basamaklı altın merdiven (koyudan parlağa #6B5214 → #F5B82E), her basamak "Çizgi" öğe animasyonuyla
alttan yukarı büyüyerek belirir. Canva'nın ücretsiz sürümünde öğe başına gecikme ayarı olmadığı için basamaklar birbirine yakın zamanda yükselir.

---

## Slayt 3 — Demo videosu (1 dakika)

Video dosyaları: `docs/video/Kodera-SEVIYE-demo-2dk.mp4` (1:55, yavaş tempo; Canva'da kullanılan) ve `docs/video/Kodera-SEVIYE-demo-1dk.mp4` (1:01, hızlı tempo).
Kayıt: `PACE=2.2 npm run record:pitch` (PACE olmadan ~1 dk), dönüştürme: `npm run video:mp4`.

> Süre uyarısı: 3 dakikalık sunumda 2 dakikalık video, Problem + Çözüm'e yalnızca ~1 dakika bırakır. Ya anlatımı videonun üstüne yayın
> (aşağıdaki akışın 0:55–1:40 kısmını video oynarken söyleyin) ya da jüride 1 dakikalık sürümü kullanın.
Slayta sadece video ve bir alt yazı koyun:

**Alt yazı:** "Aynı istek, üç farklı seviye. Teslimde otomatik etik beyan."

**Tam ekran:** Canva'da slayt 4'teki video çerçevesi slayt 5'e bağlı; sunumda videoya tıklayınca video tüm sayfayı kaplayan
slayt 5 açılır (otomatik oynar), ← tuşu slayt 4'e döndürür. Slayt 5'te metin yok; yalnızca video.

### Video akışı (1 dk sürümde yaklaşık 70 saniye; 2 dk sürümde süreler ~1,7 kat; ekranda altyazı bandı var)

| Saniye | Ekran | Sesli anlatım (sunan kişi canlı söyler) |
| --- | --- | --- |
| 0–6 | Ana sayfa, beş basamaklı merdiven | "SEVİYE, öğretmenin yapay zekâya ne kadar yardım edeceğini seçtiği beş basamak." |
| 6–16 | Öğretmen girişi → ödeve SEVİYE etkinliği ekleme → Seviye 2 seçimi | "Öğretmen ödevi kendi platformunda açıyor, SEVİYE'yi ekliyor ve Seviye 2'yi seçiyor: düşünmeye yardım, metin yok." |
| 16–30 | Öğrenci girişi → çalışma alanı → "Bana giriş paragrafını yaz" → AI reddeder, soru sorar | "Öğrenci 'giriş paragrafını yaz' diyor. Yapay zekâ yazmıyor; sınırı açıklıyor ve düşündüren sorular soruyor." |
| 30–42 | Teslim öncesi özet: etik beyan → teslim | "Teslimde beyan kendiliğinden oluşuyor: kaç mesaj, hangi amaçla, kaç kez sınır dışı istek. Yapay zekâ yazmadı, olaylar yazdı." |
| 42–54 | Öğretmen değerlendirme → SEVİYE paneli: süreç çizelgesi, ilk/son taslak | "Öğretmen sonucu platformunda görüyor; panelde süreç ve seviye dışı istekler işaretli. Not yok, yargı yok." |
| 54–72 | Aynı istek diğer seviyelerde: 1 kapalı, 3 üç cümle + "Doğrula:", 4 önce sen yaz, 5 tam paragraf | "Aynı istek: Seviye 1'de yapay zekâ yok; 3'te üç cümle ve doğrulama çağrısı; 4'te önce öğrenci yazar; 5'te paragraf. AI aynı; öğretmenin tercihi farklı." |

---

## 3 dakikalık konuşma akışı

**0:00–0:15 Açılış.** "Biz Kodera. Ürünümüz SEVİYE. Tek cümle: Öğretmen seviyeyi seçer, yapay zekâ o kadar yardım eder, süreç görünür kalır."

**0:15–0:55 Problem (slayt 1).** "Öğrenciler ödevde yapay zekâ kullanıyor; bu artık tartışılmıyor. ODTÜ Geliştirme Vakfı Okulları bu yıl politikasını yayımladı: her ödev için kullanım seviyesi, etik beyan, süreç değerlendirmesi. Politika hazır, uygulayacak araç yok. Tartışılan şu: okul ne yapacak? Ya yasaklıyor, ya serbest bırakıyor. 'Fikir alabilir ama yazdıramaz' diyen öğretmen bu kuralı uygulayacak araç bulamıyor. Dedektörler ise metni 'AI mı değil mi' diye sorguluyor; öğretmenin asıl merak ettiği 'öğrenci AI'ı ne için kullandı' sorusuna cevap vermiyor. Sonuç: öğretmenin pedagojik tercihi sürecin dışında kalıyor."

**0:55–1:40 Çözüm (slayt 2).** "SEVİYE, öğretmenin elindeki pedagojik tercihi çalışma alanına taşıyor. Beş seviye: kapalıdan birlikte üretime. Öğretmen okulun ders platformundaki ödeve SEVİYE'yi ekliyor, seviyeyi seçiyor; öğrenci ödevi aynı platformdan açıyor. Üç şey oluyor. Bir: kural gerçekten uygulanıyor. Aynı istek seviyeye göre soruya, kısa bilgiye ya da paragrafa dönüşüyor; model kuralı aşmaya kalksa bile deterministik koruma katmanı tutuyor. İki: süreç kayda dönüşüyor. Mesajların amacı ve seviye dışı istekler olay olarak tutuluyor. Üç: teslimde etik beyan kendiliğinden oluşuyor; yapay zekâ yazmıyor, olaylar yazıyor. Not vermiyoruz, 'kopya' demiyoruz, dedektör değiliz. Öğrenci itiraz notu ekleyebiliyor."

**1:40–2:45 Demo (slayt 3, video 1 dk).** Video oynarken yukarıdaki anlatımı canlı söyleyin. Vurgu cümlesi, Seviye 2'de reddin göründüğü an: "Bakın, yazmıyor; soruyor."

**2:45–3:00 Kapanış.** "Yapay zekâyı eğitimden çıkaramayız. Ama eğitimde hangi rolde olacağını öğretmen belirleyebilir. SEVİYE bunu bir tıkla yapılabilir hâle getiriyor. Teşekkürler."

**Olası jüri soruları ve kısa cevaplar**
- *Öğrenci başka sekmede AI kullanırsa?* "Bunu engellediğimizi iddia etmiyoruz. SEVİYE gözetim ürünü değil; izinli kullanımın şeffaf çalışma alanı. Süreç görünür olunca öğrenci için en kolay yol SEVİYE içinde kalmak oluyor."
- *Gerçek LMS entegrasyonu var mı?* "Bağlantı katmanı ve gömülü ekranlar gerçek; belirteç formatı LTI 1.3 taleplerine göre tasarlandı, imza şimdilik paylaşılan sırla basitleştirildi. Tam LTI 1.3 yol haritasının ilk maddesi."
- *Model kuralı aşarsa?* "Modelin kendi bildirimine güvenmiyoruz. Deterministik koruma katmanı uzun cümleyi, tırnaklı örneği ve enjeksiyonu yakalar; 31 ısrar testi ve taslak içi enjeksiyon testi geçiyor."
- *Gizlilik?* "Gerçek ad yok; LMS'den yalnızca opak kullanıcı kimliği gelir. Kişisel bilgi içeren mesaj saklanmaz; yapıştırmanın yalnızca karakter sayısı tutulur."
- *İş modeli?* "B2B okul/kurum ürünü: kurumun AI politikasını ödev akışına uygulayan politika motoru. Değer LLM'de değil, politika + süreç verisi + öğretmen iş akışında."

---

## Yükleme kontrol listesi (son 1 saat)

- [ ] Canva'da 5 slayt (Problem, Çözüm, Ekip, Demo, Tam ekran video): her birinde grup adı. Sihirli Animasyon "Dijital" stili tüm sayfalarda açık.
- [ ] Slayt 1 ve 2 metinleri yapıştırıldı; merdiven ekran görüntüsü eklendi (ana sayfa, 1280 px genişlik).
- [ ] Demo videosu yüklendi ve slayt 3'te otomatik oynatma kapalı (sunan kişi başlatır). Süre 60 sn altında.
- [ ] Video sessiz; anlatım canlı yapılacak. Alternatif: internet yavaşsa videoyu önceden telefona/USB'ye alın.
- [ ] Yedek: `npm run dev` açık bir dizüstü; video açılmazsa canlı gösterim (Seviye 2'de "Bana giriş paragrafını yaz").
