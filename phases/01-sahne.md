# Faz 01 · Kaynak sahneyle aynı görünüm

**Amaç** · Kaynak GLB'deki 16 mesh grubunu, 23 malzemeyi, 21 gömülü dokuyu, aydınlatma renklerini ve koordinatları koru. Ana kamera oyuncuya ait.

**Oku** · `docs/HARITA.md`, `src/scene.ts`, `tests/map.test.mjs`. Yalnız gerekliyse PDF'nin ilgili sayfası.

1. Açılış ve yeniden yüklemede tek WebGLRenderer, tek sahne ve tek oyuncu kamerası bulunduğunu denetle. Kameraya modelde kayıtlı 195 saniyelik animasyonu bağlama. Yerel GLB dışında bir sahne kaynağına bağlanma.
2. Sabit karşılaştırma noktaları seç. Salondan soba ve TV, arka bahçeden eve dönüş, garajdan iç kapı, çocuk odası, çatı masası ve sinema eşiklerinde ekran görüntüleri al. Koordinat, yatay/dikey açı, çözünürlük ve kamera FOV değerlerini kaydet. Birincil karşılaştırma özgün GLB'dir.
3. Renk hatası görürsen vertex color, renk uzayı, gömülü JPEG yönü, KHR_materials_unlit ve ton eşlemeyi sırayla kontrol et. Işık zaten malzemeye işlenmiştir. Canlı ışık ekleyerek rengi telafi etme. Ufuk yalnız uzakta kalmalı.
4. Hata ve kaynak temizliği yap. Bozuk model, eksik dosya ve grafik bağlamı kaybı anlaşılır mesaj vermeli. Çift yükleme, iki render döngüsü, kontrolsüz texture ve ImageBitmap ömrünü kontrol et. Gerekirse ölçülebilir bir regresyon testi ekle.

**Kabul** · `npm run check` geçer. 777.910 üçgen, aynı geometri ve malzemeler korunur. Seçilen açılar farklı bakışlarda boş yüzey veya siyah doku vermiyor. İstenmeden animasyon oynatılmıyor.

**Teslim** · `reports/01.md` içinde açı listesi, tarayıcı, gözlem, fark ve kontrol kanıtları. Yalnız gerekirse uygulama değişikliği. Sırada `/faz 02` var.
