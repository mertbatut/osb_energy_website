# BESS tasarım önizlemeleri

Kullanıcı seçimi için üç çalışan tasarım. Bu dal mevcut üretim sürümünün yerine geçirilmez; mevcut Vercel projesinde Preview ortamına dağıtılır.

- `/bess-onizleme/tas`: Açık taş zemin, büyük ürün sunumu ve üç ürün kartı.
- `/bess-onizleme/antrasit`: Antrasit hero, ortalanmış ürün ve yatay ürün satırları.
- `/bess-onizleme/katalog`: Beyaz zemin, ürün ailesi ve hizalanmış teknik karşılaştırma.

Her tasarımda `/konteyner`, `/endustriyel-kabin`, `/ac-kabin` detayları vardır. Üstteki tasarım bağlantıları aynı ürünü koruyarak diğer tasarıma geçer. BESS menüsü ve geri bağlantısı ilgili önizlemede kalır. Menü/ürün/iletişim bağlantıları, modal odak döngüsü, Esc ve odağın geri verilmesi çalışır.

Veriler onaylı Sites önizlemesinin 30. sürümünden alınmış `src/data/bess.json` içindedir. Eksik teknik değer eklenmedi. Ürünler tek veri kaynağı ve ortak React şablonunu kullanır. Başlıklar Manrope, etiketler ve gövde Source Sans 3'tür. Ana sayfa akışına BESS veya hibrit enerji bölümü eklenmez.

`ProductVisual.jsx`, orijinal fotoğraftaki ön yüz köşelerini bir dikdörtgene eşleyen homografiyle CSS perspektif düzeltmesi yapar. Ürün üzerindeki yazılar ve görseller aynı kaynak dosyalardır; üretken görsel kullanılmadı. ResizeObserver dönüşümü ekran ölçüsüne göre günceller. Büyütme penceresinde orijinal fotoğraf gösterilir.

Önizlemeler noindex'tir ve sitemap dışındadır. Seçimden sonra önizleme çubuğu ve diğer tasarım stilleri/rotaları kaldırılarak seçilen tasarım `/bess` yoluna taşınabilir. Önizleme için yeni Vercel projesi veya alan adı oluşturulmaz; üretim alias'ı değiştirilmez.

360, 390, 1280 ve 1440 px'te 12 BESS sayfası için 48 ekran görüntüsü alındı. Konsol hatası ve yatay taşma yoktur. Temsilî görseller `screenshots/` içinde. Doğrulama komutları:

```sh
npm run lint
npm run build
npm run preview -- --host 127.0.0.1 --port 5176
TEST_BASE_URL=http://127.0.0.1:5176 npm run test:e2e
```
