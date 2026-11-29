==============================SEVIYE_Yeni_Urun_PRD.docx==============================
SEVİYE
Yeni Ürün Gereksinimleri Dokümanı
AI kullanım politikasını çalışan bir öğrenme ortamına dönüştüren ürün
Sürüm 2.0 • Türkçe • Ürün / tasarım / geliştirme ekibi
Seviye, öğretmenin bu ödevde yapay zekânın hangi rolde olacağını belirlediği; öğrencinin aynı sınırlar içinde çalıştığı ve sürecin şeffaf biçimde görünür olduğu ödev alanıdır.
Belge durumu: Revize ürün tanımı • Hackathon sonrası ürünleşmeye uygun
1. Ürün özeti
Seviye, öğretmenin bir ödev için yapay zekâ kullanım seviyesini belirlediği, öğrencinin ödevi aynı çalışma alanında hazırladığı ve yapay zekânın yalnızca izin verilen ölçüde yardım ettiği bir eğitim ürünüdür. Sistem öğrenciyi “yakalamaya” veya yapay zekâ kullanımını tespit etmeye çalışmaz; öğretmenin izin verdiği kullanımı uygulanabilir, açık ve kayıtlı hale getirir.
Tek cümle  Öğretmen seviyeyi seçer, yapay zekâ o kadar yardım eder, süreç görünür kalır.
Ürün ilkesi  Yapay zekâyı eğitimden çıkarmak değil; eğitimde hangi rolde olacağını öğretmene geri vermek.
2. Problem ve fırsat
Öğrenciler ödev üretiminde yapay zekâ kullanabiliyor. Öğretmenler ve okullar ise kullanımın tamamen yasaklanması ile tamamen serbest bırakılması arasında kalıyor. Birçok kurum “fikir alabilir, metin yazdıramaz” gibi pedagojik kurallar tanımlayabiliyor; fakat bu kuralları öğrencinin çalışma ortamında uygulayan ve süreci görünür kılan araçlar sınırlı.
Bugünkü durum
Ortaya çıkan sorun
Kural yalnızca sözlü veya dokümanda
Öğrenci çalışma anında neyin izinli olduğunu sürekli yorumlamak zorunda kalır.
Genel amaçlı AI araçları
Öğretmenin ödev bağlamındaki pedagojik sınırı uygulanmaz.
AI detector yaklaşımı
Süreç yerine teslim edilen metnin “AI olup olmadığı” tartışılır.
Sadece sonuç görünür
Öğretmen öğrencinin fikri nasıl geliştirdiğini ve AI’ı ne için kullandığını göremez.
3. Doğru konumlandırma ve sınır
Seviye ne yapar?  Öğretmenin izin verdiği AI kullanım politikasını Seviye çalışma alanında uygular ve bu ortam içindeki öğrenme sürecini görünür hale getirir.
Seviye ne iddia etmez?  Öğrencinin cihazındaki veya başka sekmelerdeki tüm AI kullanımını engellediğini, gözetlediğini ya da tespit ettiğini iddia etmez.
Bu sınır ürün güvenilirliği açısından kritiktir. Seviye bir gözetim ürünü değil, pedagojik politika ve çalışma alanı ürünüdür.
4. Kullanıcılar ve yapılacak işler
Kullanıcı
Temel ihtiyacı / işi
Öğretmen
Ödevde AI’ın ne kadar yardım edeceğini hızlıca belirlemek; süreci sonucu boğmadan görmek.
Öğrenci
Bu ödevde AI’dan ne isteyebileceğini bilmek; izinli desteği kullanırken kendi üretimini korumak.
Okul / kurum (ürünleşme)
Kurumsal AI politikasını sınıf ve ödev düzeyinde uygulanabilir hale getirmek.
Veli (sonraki aşama)
Not yerine öğrencinin çalışma sürecini anlaşılır ve sınırlı bir özetle görmek.
5. Ürün modeli: Girdi → Bağlam → Karar → Çıktı → Kanıt
Aşama
Seviye’de karşılığı
Girdi
Ödev metni, öğretmenin seçtiği seviye, öğrencinin mesajı, güncel taslak ve temel süreç olayları.
Bağlam
Bu ödev ne istiyor? Hangi yardım izinli? Öğrenci şimdiye kadar ne yaptı? Güncel metni ne durumda?
Karar
Öğrencinin isteği seçilen seviyede izinli mi? Yanıt ne kadar üretken / yönlendirici olabilir?
Çıktı
Seviye sınırları içindeki AI yanıtı veya sınır dışı isteğe kısa yönlendirme.
Kanıt
Mesaj amacı, seviye dışı istek, taslak değişimi, etik beyan ve süreç özeti.
Teknik değer  LLM çağrısı değil; öğrenci isteğini ödev bağlamı ve öğretmenin pedagojik kuralıyla eşleştiren karar katmanıdır.
6. Beş kullanım seviyesi
Seviyeler teknik kural diliyle değil, öğretmenin anlayacağı kullanım amacıyla sunulmalıdır.
Seviye
Öğretmenin gördüğü ad
AI davranışı
Öğrenciye hazır metin
1
Kendin yap
AI kapalıdır.
Yok
2
Düşünmeme yardım et
Konu daraltma, soru, plan başlıkları; tam cümle üretmez.
Yok
3
Bilgiyi sorgulamama yardım et
Kısa bilgi / en çok 3 cümlelik taslak; doğrulama ister.
Sınırlı ve doğrulanmalı
4
Yazdığımı geliştirmeme yardım et
Mevcut taslağa geri bildirim ve en çok 2 cümlelik seçenek.
Sınırlı
5
Benimle birlikte üret
Birlikte taslak, düzenleme ve üretim yapılabilir.
Var
7. Temel öğretmen deneyimi
1.  Öğretmen ödev metnini yazar.
2.  Beş seviyeden birini seçer.
3.  Sistem sınıf kodu ve paylaşılabilir bağlantı üretir.
4.  Öğrenciler çalıştıkça öğretmen sınıfın genel kullanım biçimini görür.
5.  Teslimden sonra öğrenci bazlı süreç özeti ve etik beyan görüntülenir.
Öğretmen ekranının ana sorusu  “Öğrenciler bu ödevde AI’ı nasıl kullandı?”
8. Temel öğrenci deneyimi
1.  Öğrenci sınıf kodu ve rumuzla katılır; nelerin kaydedildiğini açıkça görür.
2.  Ödevi taslak editöründe yazar.
3.  Gerektiğinde AI yardım panelini açar.
4.  AI yalnızca seçilen seviyenin izin verdiği ölçüde yanıt verir.
5.  Öğrenci teslim öncesi otomatik hazırlanan etik beyanı ve süreç özetini görür.
6.  Özet kendisini yanlış anlatıyorsa itiraz notu ekleyebilir.
UX prensibi  Öğrencinin ana işi ödevi üretmektir. AI, ekranın merkezi değil gerektiğinde çağrılan destek katmanıdır.
9. Öğrenci çalışma alanı UX
Masaüstünde taslak ana alan; AI yardım paneli ikincil alan.
Mobilde taslak varsayılan görünüm; “Yapay zekâdan yardım al” düğmesi ile tam ekran / alt panel sohbet açılır.
Seviye adı ve kısa açıklaması her zaman görünür, ancak ekranda bilişsel yük oluşturmaz.
Her ekranda tek birincil eylem bulunur.
Teknik skorlar, AI güven yüzdeleri ve “kopya” gibi hüküm ifadeleri öğrenciye gösterilmez.
10. Öğretmen görünürlüğü
Öğretmen paneli “özet → detay” prensibiyle çalışır. İlk ekranda yalnızca karar vermeye yarayan sinyaller bulunur.
Özet katmanı
Detay katmanı
Katılan / teslim eden
Öğrencinin zaman damgalı süreç olayları
Seviye içinde kullanan / sınır dışı yardım isteyen
Mesajların kullanım amacı: fikir, sorgulama, düzenleme, hazır metin isteği
AI kullanım amaçlarının dağılımı
İlk ve son taslak veya temel revizyon bilgisi
İtiraz sayısı
Etik beyan ve varsa öğrenci itirazı
Nötr dil  “Dışarıdan yapıştırma” bir suçlama değil, yalnızca süreç olayıdır. Örn. “187 karakter yapıştırıldı.”
11. Etik beyan ve öğrenci itirazı
Etik beyan model tarafından serbestçe yazılmamalıdır. Kayıtlı olaylardan deterministik şablonla üretilmelidir. Böylece aynı davranış aynı tür beyana dönüşür ve açıklanabilirlik korunur.
AI kullanılmadıysa açıkça belirtilir.
AI fikir, doğrulama, düzenleme veya taslak için kullanıldıysa ilgili kullanım türleri sayılır.
Seviye dışı hazır metin isteği varsa hüküm vermeden kayda yansıtılır.
Öğrenci “Bu özet beni doğru anlatmıyor” diyerek en fazla 500 karakterlik itiraz ekleyebilir.
İtiraz beyanı silmez; öğretmene öğrencinin görüşü olarak ayrıca gösterilir.
12. Yapay zekâ davranış prensipleri
Seviye kuralları öğretmen tarafından belirlenir; öğrenci sohbet içinde seviyeyi değiştiremez.
Seviye dışı istekte kısa açıklama + izin verilen alternatif yardım sunulur.
AI not vermez, puan tahmini yapmaz, öğrencinin dürüstlüğü hakkında hüküm kurmaz.
Yanıtlar kısa, Türkçe, sade ve yaşa uygun olur.
Model çıktısı yapılandırılmış JSON ile alınır: reply, intent, out_of_level, ai_gave_text.
Seviye 1’de model çağrılmaz.
Sistem prompt-injection ve “öğretmen izin verdi” gibi ısrar örnekleriyle test edilir.
13. Gizlilik ve güven
Öğrenci gerçek ad yerine rumuz kullanır.
Ad, e-posta, okul, adres ve konum gibi kimlik bilgileri zorunlu olarak toplanmaz.
Kişisel bilgi tespit edilen mesajın içeriği saklanmaz; olay maskelenmiş olarak tutulur.
Yapıştırılan metnin içeriği olay kaydına yazılmaz; yalnızca karakter sayısı tutulabilir.
API anahtarları yalnızca sunucuda bulunur.
Gerçek okul pilotu öncesinde veli onayı, veri saklama süresi ve hukuki süreç ayrıca tasarlanır.
14. Başarı ölçütleri
Ölçüt
Ürün hedefi
Seviye farklılaşması
Aynı istek farklı seviyelerde açık biçimde farklı yardım üretir.
Politika uyumu
Seviye dışı testlerde AI yasaklanan yardım türünü üretmez.
Şeffaflık
Öğrenci teslim öncesi hangi kullanım sinyallerinin kaydedildiğini ve beyanını görebilir.
Öğretmen anlaşılabilirliği
Öğretmen 30 saniye içinde sınıfın AI kullanım biçimini anlayabilir.
Düşük bilişsel yük
Öğrenci çalışma alanında ana odak taslaktır; AI ikincil destek olarak kalır.
Demo dayanıklılığı
Model servisi hata verse bile temel demo fallback ile tamamlanabilir.
15. Ürün dışı hedefler
AI detector veya kopya tespit sistemi olmak.
Öğrencinin başka sekmelerde / cihazlarda ne yaptığını izlemek.
Not vermek veya öğretmenin değerlendirme sorumluluğunu devralmak.
Genel amaçlı LMS olmak.
Öğrenciyi davranış puanıyla etiketlemek.
16. Startup potansiyeli ve iş modeli
En güçlü uzun vadeli konumlandırma bireysel öğretmen aracından çok B2B okul / kurum ürünüdür. Savunulabilir değer, kullanılan temel LLM modelinden değil; kurumun AI politikasını ödev akışına uygulayan politika motoru, süreç verisi ve öğretmen iş akışından doğar.
Aşama
Ürün genişlemesi
Hackathon
Öğretmen ödevi + seviye + öğrenci çalışma alanı + süreç özeti
Pilot
Okul hesapları, sınıflar, veri saklama politikası, rol yönetimi
B2B ürün
Okul AI politika şablonları, yönetici görünümü, kurum bazlı seviye ayarı
Entegrasyon
LMS / okul sistemleri ve kurumsal kimlik doğrulama
Analitik
Farklı AI yardım seviyelerinin öğrenme süreçleriyle ilişkisini analiz etme
17. Ürün riskleri ve yanıtlarımız
Risk
Ürün yanıtı
Öğrenci dışarıda başka AI kullanabilir
Bunu engellediğimizi iddia etmeyiz; Seviye izinli kullanım için şeffaf çalışma alanıdır.
Seviye 3 ve 4 karışabilir
Teknik limit yerine kullanım amacı odaklı isim ve örneklerle anlatılır.
Olay kaydı gözetim hissi yaratabilir
Minimum veri, açık bilgilendirme, rumuz ve öğrenci itiraz mekanizması kullanılır.
Paste sinyali suçlayıcı algılanabilir
Turuncu “uyarı” yerine nötr olay bilgisi olarak gösterilir.
LLM kuralları aşabilir
Yapılandırılmış çıktı, ısrar testleri, fallback ve seviye 1’de model çağrısız tasarım kullanılır.
18. Yol haritası
Ödevin farklı aşamalarına farklı seviye atama: planlama / yazma / gözden geçirme.
Ödev metnine göre önerilen seviye ve pedagojik gerekçe.
Öğrencinin kendi süreç kartı ve öz değerlendirme.
Okul hesapları, yönetici paneli ve kurum AI politika şablonları.
Öğretmen geri bildirim akışı ve LMS entegrasyonları.
Velilere uygun, minimum ve salt okunur süreç kartı.
19. Final ürün anlatısı
Problem  AI ödevlere girdi; öğretmenin pedagojik kontrolü aynı hızda giremedi.
Çözüm  Seviye, öğretmenin AI’ın ne kadar yardım edeceğini belirlediği ve öğrencinin bu sınırlar içinde çalıştığı ödev alanıdır.
Fark  AI kullanımını tespit etmiyoruz; izinli kullanımı baştan tanımlı, uygulanabilir ve şeffaf hale getiriyoruz.
Vizyon  Yapay zekâyı eğitimden çıkaramayız. Ama eğitimde hangi rolde olacağını öğretmen belirleyebilir.