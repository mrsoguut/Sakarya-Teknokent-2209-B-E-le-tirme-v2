# Sakarya Teknokent · 2209-B Eşleştirme v0.2

Bu sürüm tarayıcıda çalışan bir prototiptir. Gerçek kişi bilgisi kullanmayın. Rol değiştirme demo amaçlıdır. Oturum doğrulama, sunucu yetkilendirmesi, ortak veri tabanı ve e-posta gönderimi yoktur. Buradaki talep resmî TÜBİTAK başvurusu yerine geçmez.

## GitHub ve Vercel

1. Önceki sürümü Git geçmişinde koruyun. Mevcut repoda yeni bir dal açarak ön izlemeyi deneyebilirsiniz.
2. Tek bir ZIP paketini çıkarın. Vercel'in yayınladığı dizine index.html dosyasını, css ve js klasörlerini birlikte kopyalayın. Klasör adlarını ve iç yapılarını koruyun. Önceki uygulama aynı dizinde index.html ise yeni dosyayla değiştirin. Eski index.html.html dosyası bu sürümde kullanılmıyor. Başka bir uygulamanın ana sayfasının üzerine yazmayın.
3. GitHub'a tek commit ile yükleyin. Proje düz HTML, CSS ve JavaScript kullanır. Derleme ve paket kurulumu gerekmez. Git entegrasyonu açıksa Vercel ön izleme adresinde kontrol edip üretim dalına birleştirin.
4. Yama paketi yalnızca çalışma dosyalarını içerir. İlk modüler sürüm olduğu için bu dosyaların tümü gereklidir. Tam paket ayrıca bu kılavuzu ve tests/check.cjs dosyasını içerir. İki paketi üst üste yüklemeniz gerekmez.

## Yerel kullanım

VS Code Live Server ile index.html dosyasını açın veya proje dizininde Python 3 ile çalıştırın.

    python -m http.server 8080 --bind 127.0.0.1

Tarayıcıda http://127.0.0.1:8080 adresini açın. Testler için Node.js 20 veya üzerinde proje dizininde aşağıdaki komutu çalıştırın.

    node tests/check.cjs

Bu kontroller bellek içi tarayıcı taklidiyle iş kurallarını sınar. Gerçek cihazlarda görsel test ayrıca yapılmalıdır.

## İlk deneme

- Yönetici panelinde bekleyen kartı açın. Bir gerekçe yazıp revizyon isteyin.
- Rol değiştir üzerinden ilk akademisyeni seçin. Başvurularım bölümünde talebi düzenleyin ve yeniden gönderin.
- Yönetici olarak onaylayın. İlk firma hesabında talebi inceleyin. Konuyu yeni başvurulara kapatma seçeneği isteğe bağlıdır. Mevcut başvurular silinmez.
- Öğrenci panelinde insaat, Python ve bölüm filtrelerini deneyin. Öğrenci doğrudan başvuru yapamaz.
- Firma ve akademisyen panelinde sayfayı yenileyin. Mobil cihazda tabloyu yatay kaydırın.

## Kapsam ve veri

Önceki sau_teknokent_2209b_v3 anahtarı kullanılır. Aynı tarayıcı profili ve aynı site adresinde uyumlu kayıtlar tekrar açılır. Ön izleme adresinin verileri ayrı tutulur. Geçmiş hareketler yeni işlemlerden itibaren kaydedilir. Demo sıfırlama yerel değişiklikleri siler. Eşzamanlı düzenleme yerine tek sekme kullanın.

Firma ekip büyüklüğünü 1–5 aralığında seçebilir. Aynı ekipte yinelenen e-posta engellenir. Başka bir eşleşmede aynı e-posta varsa firma kararında uyarı çıkar. Çoklu başvuru ve firma kontenjanı için kesin kurallar uygulanmaz. Bir konuyu kapatmak yeni talepleri durdurur, açık revizyonların yanıtlanmasına izin verir.

## Kod düzeni

- css/base.css ve css/interface.css temel ve duyarlı görünümü tanımlar.
- js/demo.js örnek kayıtları, js/store.js tarayıcı kaydını ve işlem geçmişini yönetir.
- js/common.js rol seçimini ve menüyü, js/main.js başlangıç akışını yönetir.
- js/catalog.js öğrenci ve akademisyen konu aramasını içerir.
- js/admin.js, js/company.js ve js/academic.js panel davranışlarını yönetir.
- js/application.js ekip formunu, doğrulamayı ve revizyonları yönetir.
