# Faz 06 · İsteğe bağlı fotoğraf avı

**Yalnız bu modu isteyen kullanıcı için çalıştır.** `/faz 06` seçimi uygulama talebidir. Serbest gezinti tek başına tamamlanabilir. Seçilmediyse sıradaki faz 07.

**Amaç** · Evin mevcut nesnelerine odaklanan kısa bir keşif oyunu. Bölümleri, mobilyaları ve malzemeleri değiştirme. Yeni bir sahne oluşturma.

**Oku** · `src/scene.ts`, `src/world.ts`, `src/input.ts`, `docs/HARITA.md`. Ayrı `src/hunt.ts` modülü aç.

1. Başlangıçta serbest gezintiyi varsayılan tut. Oyuncu Fotoğraf avı seçtiğinde altı hedef ve bir sayaç göster. Her hedefi mevcut eşyanın gerçek konumunda sınamak için şu yaklaşık merkezlerle başla. Sıra serbesttir.

| Hedef | X, Y, Z (cm) | Yaklaşık azami mesafe |
| --- | --- | --- |
| Salon sobası | 898, 103, 87 | 430 cm |
| Garajdaki mavi otomobil | -382, 490, 38 | 515 cm |
| Bahçe ateş çukuru | 1314, -533, 20 | 515 cm |
| Çocuk odasındaki ayıcıklar | 65, 110, 398 | 385 cm |
| Çatıdaki RGB klavye | 198, 182, 695 | 340 cm |
| Sinemadaki patlamış mısır | 790, 355, 672 | 260 cm |

2. Dünya koordinatlarına çevir. GLB'de nesneler malzeme grupları altında birleştiği için yalnız mesh adına dayanma. Konum, aynı mekân, mesafe, kameranın merkez doğrultusu ve arada kapatan yüzey testi kullan. Three.js Raycaster maliyetini fotoğraf eylemine ve yakın adaylara sınırla. İlk kesişimin aradaki duvar olmadığına bak. Hedef koordinatlarını gerçek görüşle kalibre et.
3. E tuşu veya dokunmatik deklanşörle yakala. Başarılı hedefi bir kez say. Canlı render karesinden küçük bir anı görüntüsü üret. Tarayıcı kamera izni, sunucu, veritabanı ve dosya yüklemesi gerekmez. Görüntüleri oturum belleğinde tut. Mod kapanınca serbest bırak.
4. Tamamlanınca altı küçük kare, yeniden oyna ve serbest gezintiye dön seçenekleri sun. Kısa ipucu ver. Adresi/duvarı geçince otomatik puan verme. Yeni oyun için temiz sıfırlama testi yaz.

**Kabul** · Yanlış kat, duvar arkası, tekrar, uzaktan çekim ve serbest gezinti puan vermez. Her hedef için en az bir erişilebilir çekim yeri göster. Masaüstü ve mobilde 6/6 mümkün. `npm run check` geçer.

**Teslim** · `reports/06.md`, hedef kalibrasyonları ve testler. Sırada `/faz 07` var.
