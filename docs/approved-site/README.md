# Onaylı OSB Energy uygulaması

Kaynak: https://osb-energy-tasarim-alternatifleri.amusingcoot2.chatgpt.site/ — Sites sürüm 15, 11 Aralık 2026 (Türkiye).

Önizleme oturum gerektirdiği için sahibinin bağlı Sites hesabının sağladığı erişimle okundu. Erişim bilgileri depoya yazılmadı. `data.js` içindeki 27 proje (24 RES, 3 GES), altı kurumsal/hizmet içerik kaydı ve üç tam blog metni `src/data/content.json` içine taşındı. Onaylı WebP fotoğraflar ve yerel fontlar `public/assets/` altında. Orijinal 11 PNG logo `src/assets/images/` altından Vite import edilir; public altında PNG kopyaları yoktur.

`landing.js` uygulamaya kopyalanmadı. Okunabilir React bileşenleri `src/site/` altında. Referansın stilleri `reference.css` içinde korunur; nötr marka rengi, koyu logo zemini ve ortalanan mobil menü gereksinimleri `src/index.css` içinde uygulanır. BESS, hibrit akış, telemetri ve Proje Süreci sayfaya eklenmedi. 350 MW+ başlığı kaynak şirket beyanıdır; katalogdan toplam türetilmez. Harita kaynak dosyası değiştirilmeden kullanılır. Işıksoy RES-2 konum tutarsızlığı referanstaki açıklamayla korunur.

## Geliştirme ve doğrulama

```sh
npm ci
npm run dev
npm run lint
npm run build
npx playwright install chromium
npm run preview -- --host 127.0.0.1 --port 5175
TEST_BASE_URL=http://127.0.0.1:5175 npm run test:e2e
```

Üretim derlemesi 42 ayrı sayfa ve bir 404 HTML dosyası oluşturur. Her sayfada ilk yanıtta başlık, açıklama, canonical, Open Graph ve Twitter metaları bulunur. Robots ve sitemap mevcut doğrulanmış üretim alanı `https://osbenergywebsite.vercel.app` için üretilir. Tasarım sistemi ana menüde ve sitemap içinde değildir; noindex kalır. `vercel.json` temiz rotaları statik HTML'e eşler; Vite preview aynı eşlemeyi uygular. Önizleme sorgu rotaları ile kamu sitesinin eski adresleri React çözümleyicisinde desteklenir; basit eski yollar hosting seviyesinde yönlendirilir. Kaynak blog 1–3 kimlikleri yeni blog 0–2 kimliklerine eşlenir.

Son üretim derlemesi üzerinde 190 test geçti; iki masaüstü mobil menü testi uygulanabilir olmadığı için atlandı. Tüm 42 sayfa dört genişlikte açıldı. Kaynak metinler, tüm resimlerin yüklenmesi, boş bağlantılar, taşma, canonical ve robots kontrol edildi. Arşiv sayıları, Türkçe arama/filtre birleşimi, galeri dolaşımı ve odak döngüsü, Esc ve odağın geri verilmesi, mobil menü, logo duraklatma/sürdürme, reduced-motion ve eski kimlikler test edildi. Son npm kurulum/güncelleme çıktısı sıfır güvenlik açığı bildirdi.

Ekran görüntüleri ve ölçümler `screenshots/` ve `visual-measurements.json` içinde. Referansla aynı hero ölçüleri: 360 px'te 21.12 px, 390 px'te 21.84 px, 1280 px'te 35.2 px, 1440 px'te 39.6 px. Referanstaki ölçülmüş değerler korunmuştur. Tüm bu genişliklerde taşma sıfırdır. Menü ortalaması, nötr renkler ve orijinal logoların koyu zemini iş talebindeki açık gereksinimlere göre referanstan farklıdır.

## İletişim ve yayın sınırları

`contact@osbinternational.com` ve `https://osbenergy.com.tr/Contact` korunur. Form sayfası HTTP 200 ile açıldı ve gerçek form işaretlemesi doğrulandı. Dış form gönderimi denenmedi; teslim edilmiş e-posta veya başarılı gönderim iddiası yoktur. Hedef alan aynı siteye bağlanırsa form bağlantısı kendi kendine döngü yaratmak yerine e-posta seçeneğine döner.

Mevcut repo `mertbatut/osb_energy_website`, mevcut Vercel projesi `osb_energy_website` (`prj_7bceIMzE0znvgUcF1vo7vEPgYX18`). Yeni repo/proje açılmadı. Kamu sitesinin DNS'i veya kurumsal alan adı eşlemesi değiştirilmedi. Önceki kaynak commit'i `781e996bec69d544b08d0cc5b19f2d67e26ca24a`; önceki üretim dağıtımı `osbenergywebsite-fmon2tzym-merts-projects-33535923.vercel.app` geri dönüş için saklıdır.
