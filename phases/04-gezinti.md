# Faz 04 · Konum seçimi, arayüz ve erişilebilirlik

**Amaç** · Oyuncu nerede olduğunu, nasıl hareket edeceğini ve nasıl duracağını anlasın. Ekranın çoğu eve ayrılsın.

**Oku** · `index.html`, `src/main.ts`, `src/style.css` ve `src/world.ts` içindeki stops, floors, room.

1. Dört konum grubunu ve 23 kaydı kullan. Yeni oda üretme. Oda adını seçilen düğmeden tahmin etmek yerine güncel koordinata bağla. Merdiven ve koridor etiketinin sınırda titreşmesini önle. Görüş noktası ile oda adının farklı olduğu yerleri açıklığa kavuştur.
2. Konum listesini geçici hızlı erişim olarak koru. Varsayılan yürüyüşte otomatik rota, zorunlu hedef ve kamera kesmesi olmasın. Menüde güncel konumu vurgula. İstenirse başlangıç noktasına güvenli dönüş sun.
3. Tab sırası, klavye ile seçme, görünür odak, Esc ile kapanış ve oda seçiminden sonra odağın oyun alanına dönmesini doğrula. Tam ekran yoksa kontrolü gizle. Yükleme ve hata iletilerini kısa, anlaşılır Türkçeyle ver.
4. 1366×768, 390×844 ve 844×390 görünümlerinde Türkçe harfleri, taşmayı, kaydırmayı ve dokunma alanlarını kontrol et. Yazıları SMS boyutuna küçülterek sığdırma. Donuk dekoratif ekranlar veya dış font bağımlılığı ekleme.

**Kabul** · Konumlar tek kaynaktan gelir. Her birine seçimle geçilir. Mevcut seçim ve klavye odağı anlaşılır. Menü açıkken hareket etmez. `npm run check` başarılıdır.

**Teslim** · `reports/04.md`, görsel kontrol listesi ve gerekli düzeltmeler. Sırada `/faz 05` var.
