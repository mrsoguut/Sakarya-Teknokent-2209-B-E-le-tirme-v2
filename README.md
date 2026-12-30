# Sakarya Teknokent · 2209-B eşleştirme v0.4.3

Tarayıcıda çalışan bir demodur. Gerçek veri veya kişisel belge kullanmayın. Rol seçici kimlik doğrulamaz. Veriler farklı cihazlar arasında paylaşılmaz. Bu kayıtlar TÜBİTAK'a başvuru oluşturmaz.

## GitHub ve Vercel

Yeni bir repo için Tam paketini çıkarın. Vercel'in yayımladığı dizinde index.html, assets/, css/ ve js/ birlikte olmalı. Framework Preset olarak Other seçilebilir. Statik uygulama için derleme veya npm kurulumu gerekmez. V0.4, V0.4.1 veya V0.4.2 kurulu repoya Yama paketini açarak dosyaları aynı yollara kopyalayın. Her iki paketi bir arada yüklemeyin. server/ dizini ilerideki sunucu çalışması için örnek kod içerir. Statik siteye gizli anahtar veya SMTP parolası koymayın.

Yerel deneme için proje dizininde python -m http.server 8080 --bind 127.0.0.1 çalıştırın. http://127.0.0.1:8080 adresini kullanın. Aynı tarayıcı ve site adresinde v0.3 kayıtları korunur. Yeni örnekler yalnızca temiz depoda görünür. Demo sıfırlama işlemi yerel kayıtları ve ekleri siler. Deneme için ayrı bir tarayıcı profili kullanabilirsiniz.

## Görünüm

Giriş ekranında rolü seçin. Varsayılan açık temadır. Ay veya güneş düğmesiyle yapılan seçim aynı tarayıcıda saklanır. Yönetimde sol menüyü daraltabilirsiniz. Genel bakışta grafik çubuklarına tıklayarak kayıtları inceleyin. Haftalık grafik son kayıt haftasında biter. Genel bakış çıktıları konuları, Raporlar çıktıları seçili liste ve filtreleri kullanır. PDF için yazdırma ekranında arka plan grafiklerini açabilirsiniz.

## Gezinme

Üstteki geri oku ve tarayıcı geçmişi sekmeleri, detayları ve başvuru penceresini izler. Aynı sekmede yenileme yapıldığında seçili liste, arama ve kaydırma konumu korunur. Kaydedilmemiş form girişleri ve dosya seçimleri geçmişe alınmaz. Giriş ekranı düğmesi ile çıkıldığında eski oturumun ekranları yeniden açılmaz. Geri tuşu onay, eşleşme veya ret işlemini geri almaz.

## İlk deneme

1. Yönetici ekranında Raporlar bölümünde Firmalar veya Akademisyenler kartını seçin. Satırı açarak ilgili konu ve grupları inceleyin. Firma, akademisyen ve durum filtrelerini deneyin. Excel çıktısı gerçek XLSX dosyasıdır. PDF düğmesinden yazdırma penceresini açıp PDF olarak kaydet seçin. Her iki çıktı filtreli özet ve seçili kartın listesini içerir.
2. İlk firma hesabıyla ilk konuda iki grubu karşılaştırın. Yönetici ön onayındaki üçüncü grup firmaya görünmez. Eşleşme kararıyla konu kapanır. Diğer gruplar, ön onay ve revizyondakiler dahil, aktif listeden kalkar. Geçmişlerini yönetici ve ilgili akademisyen görebilir.
3. Firma hesabıyla yeni konu açın. Yönetici rolünde Konu onayı sekmesinden inceleyin. Onaydan önce öğrenci ve akademisyen kataloglarında görünmez. Eski konular onaylı kabul edilir.
4. Akademisyen olarak açık bir konu seçin. Telefon ve e-postayı girin. İsteğe bağlı tek bir PDF, DOCX, XLSX veya PPTX ekleyin (en fazla 10 MB). Dosya IndexedDB'de tutulur. Yeni başvuru ekranında ve revizyonda ek değiştirilebilir. Yönetim ve onay sonrası ilgili firma aynı tarayıcıda dosyayı indirebilir.
5. Yönetici rolünde Başvurular bölümünden revizyon isteyin. Akademisyen aynı başvuruyu düzenleyip yeniden gönderebilir. Yönetim ve firma kararları E-posta sekmesinde otomatik taslak oluşturur. Eski firma kayıtlarında adres eksik olabilir.

## Sayım kuralları

- Öğrencinin tek aktif kaydı ekipteki rolünden bağımsız olarak e-postası üzerinden denetlenir. Canlı sürüm için sabit öğrenci kimliği gerekir.
- Akademisyen aynı anda en fazla 5 farklı konuya, her birine bir aktif grupla başvurabilir. Revizyon ve eşleşme hakkı kullanımda tutar. Yönetim reddi, firma reddi ve diğer grubun seçilmesi hakkı geri verir.
- Toplam konu, ön onay bekleyen ve reddedilenler dahil tüm konu kayıtlarıdır. Başvuruya açık kartı o an erişilebilen konuları sayar. Başvuru kartı geçmiş kayıtları dahil eder. Eşleşen proje kartı seçilen grupları sayar. Konu açan firma ile başvuran akademisyen tekilleştirilir. Filtre yokken dizinler tüm kayıtları gösterir.
- Dönem yönetimi henüz eklenmedi. Bir önceki sürümde birden fazla eşleşme kesinleştirilmişse geçerli olanı yönetimin belirlemesi gerekir. Mevcut eşleşmeler kendiliğinden silinmez.

## E-posta ve canlı kullanım

Demo bildirimleri tarayıcıda ön izleme içindir. Hiçbir demo kaydını gerçek gönderime aktarmayın. server/mail.mjs sunucu tarafında kullanılabilecek SMTP işçi taslağıdır. Bağımsız bir sunucu projesinde nodemailer kurulması, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS ve SMTP_FROM sunucu değişkenlerinin tanımlanması gerekir. Sunucuda yetkilendirilmiş karar ile doğrulanmış alıcıya ait bildirim aynı veri tabanı işlemi içinde kaydedilmelidir. Güvenilir kalıcı kuyrukta claim, sent, failed işlevleri ve zamanlayıcı henüz bağlı değildir. Gönderim bu sürümde etkin değildir.

Gerçek kullanımdan önce merkezi kimlik, sunucu tarafı yetkilendirme, eşzamanlı kararları denetleyen veri tabanı kuralları, dosya doğrulama ve erişim kontrollü belge depolama gerekir.

## Test

Node.js 20+ ile node tests/check.cjs ve node tests/mail.mjs komutlarını çalıştırın. Testler bellekte tarayıcı ve SMTP taklidi kullanır. Tarayıcıda dosya ekleme, mobil görünüm, yazdırma ve gerçek e-posta teslimini doğrulamaz.
