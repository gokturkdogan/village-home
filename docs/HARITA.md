# Değişmez harita ve hareket verisi

## Öncelik

1. `assets/Dag-Evi.glb` önceki 3B turdan doğrudan kopyalanmış ikili kaynaktır. Tüm modelin orijinal boyutu 37.197.136 bayt. SHA-256 aşağıdadır.

```text
f14ac8295e8ac65ca28e466547c0e5c1448fb0474c1577e0db8fe819a220886c
```

2. `assets/ufuk.jpg` aynı turun dağ dokusudur. Tarayıcıda yalnız ufuk küresinde gösterilir. `assets/walk.bin` görsel geometriye eklenmeyen yardımcı zemindir. İkisi de `world.lock.json` ile doğrulanır.
3. `referanslar/Dag-Evi-Kat-Planlari.pdf` 28 sayfa içerir. İlk dört sayfada yerleşimler, devamında 24 görsel bulunur. Tasarım farkı olduğunda mevcut model korunur. Yeniden modelleme bu kapsamın dışındadır.

## Dünya uzayı

Model +Y yukarı, metre birimlidir. Başlangıç noktası salondadır. Evin önünde yola bakınca Three.js +Z yönündesin. Hareket tablosu orijinal tasarım koordinatlarında santimetre tutar. X sağa, Y yola, Z yukarı artar. Harita açıları derece, Walk içindeki açılar radyandır. Yaw 0 arka bahçeye yönelir. Serbest kamerada YXZ sırası kullanılır.

```ts
// x, y, eye santimetre. GLB köküne ilave dönüş verme.
camera.position.set((x - 470) / 100, eye / 100, (y - 425) / 100)
camera.rotation.set(pitch, -yaw, 0, 'YXZ')
```

| Alan | Yürüyüş Z | Yerleşim |
| --- | ---: | --- |
| Bahçe | yaklaşık −49 cm | Arka bahçe Y < 0. Kamelya ve ateş çukuru +X tarafında, sauna ve sıcak havuz −X tarafında |
| Garaj | −44 cm | X < 0. Mavi araç ve atölye, iç bağlantı Y ≈ 655 |
| Giriş | 0 cm | X ≈ 0–1000, Y ≈ 0–850. Mutfak, salon, hol, portmanto ve duşsuz WC |
| Üst kat | 306 cm | Çocuk ve ebeveyn odaları, giyinme, ebeveyn ve ortak banyo, kapalı çamaşır dolabı |
| Çatı | 612 cm | X < 370 çalışma alanı, X > 605 sinema. Sahanlık ortada |

Yürüyüş güzergâhları için `src/world.ts` tek kaynaktır. Her `stops` kaydı ad, menü grubu, x, y, kat yüksekliği, yaw ve pitch içerir. Menüdeki bahçe ayrı bir bina katı değildir. Bir görüş noktasının 45 cm çevresinde en yakın geçerli bakış noktasının adı gösterilir. Daha uzakta bölge adı kullanılır.

Ekrandaki ad `Place` üzerinden gelir. Yürürken yeni ad 60 cm boyunca geçerli kalırsa, dururken 0,25 saniye sonra yazılır. Konum seçilince ve menü açılınca hemen kesin ada geçer. Başlangıç bakışı `home` kaydıdır, `Walk` kurucusu ve "Başlangıca dön" düğmesi aynı kaydı kullanır.

Altı görüş noktasının adı, bulunduğu bölgeden farklıdır. Noktadan 45 cm uzaklaşınca bölge adı yazılır:

| Görüş noktası | Bölge |
| --- | --- |
| Dağ manzarası | Arka bahçe |
| Sauna | Sıcak havuz |
| Mutfak | Salon |
| Yemek alanı | Salon |
| Merdiven (giriş katı) | Mutfak |
| Çamaşır dolabı | Üst kat holü |

Arka bahçe, yan bahçe ve odunluk listede yoktur. Buralarda listede vurgu olmaz, pencerenin üstündeki "Buradasın" satırı bölgeyi yazar.

## Hareket ızgarası

- Sıra `[kat][satır][sütun]`. Üç katman × 600 × 720 adet little-endian Int16. Toplam 2.592.000 bayt. −2000 girilemeyen alanı gösterir.
- Sütun `round((x + 1000) / 4)`, satır `round((y + 800) / 4)`. Ofset `kat * 432000 + satır * 720 + sütun`. Yükseklik santimetre olarak saklanır. En yakın izinli yüksekliğin farkı 22,5 cm'den küçük olmalıdır. Her alt adım en çok 1,7 cm.
- Eşik geçişleri ön kapıda X 538–611, Y 844–864. Arka kapıda X 451–576, Y −12–4. Garajda X −12–5, Y 624–687. Yerel boşluklar görsel GLB değiştirilmeden kapatıldı.
- Merdiven ilk kolu X ≈ 288 ve Y 515→786. Sahanlıkta X ≈ 396'ya dön. Y 786→455 ile üst kata geç. Üst kattan çatıya aynı düzende ikinci merdiven var. Ana katlar arası yükseklik 306 cm, ara sahanlık 153 cm, tek basamak yaklaşık 17 cm.
- Ham yüzey katmanları statik geometri üzerinde düşey ve yatay ışınlarla çıkarıldı. Eşik, korkuluk, geçiş payı ve erişilebilirlik kontrolleri uygulanan sonuç bu pakete eklendi. Ağın yeniden üretilmesi gerekmez. Oturum sırasında kullanıcıyı katman indeksine sabitleme. Sahanlıklarda yükseklik sürekliliğini koru.
- Yerel zemin düzeltmeleri `src/nav-patches.ts` içindedir ve yükleme sırasında bellekteki ağa eklenir. `walk.bin` değişmez. Tek kayıt merdiven altıdır, X 356–432, Y 512–656, Z 0.
- Genişliği ve engelleri ancak küçük testlerle değiştir. Görsel kayıtla hareket kısıtı farklı şeylerdir. Modeli veya ufku düzeltme amacıyla sahne dışına taşıma.

## Dosya akışı

`assets` → `scripts/assets.mjs` → `public/world` → Vite → `dist/world`.

Kaynaklar proje kökünde kalır. Gzip içeriği hash içeren .bin adlarıyla sunulur. Uygulama gerekiyorsa sıkıştırmayı dosya inerken bir kez açar, boyutu ve Web Crypto erişilebiliyorsa SHA-256 değerini denetler. Model `GLTFLoader.parseAsync` ile yüklenir. Bu bir dosya aktarım optimizasyonudur. Kaynak geometri azaltılmaz. Üretim kontrolü iki paketi yeniden açar ve ham dosyalarla bayt bayt karşılaştırır.
