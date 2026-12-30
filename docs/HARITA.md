# Değişmez harita ve hareket verisi

## Öncelik

1. `assets/Dag-Evi.glb` önceki 3B turdan doğrudan kopyalanmış ikili kaynaktır, 37.197.136 bayt, değişmez. Yayındaki `assets/Dag-Evi-2.glb` bundan `npm run model` ile üretilir, 63.825.616 bayt. Yalnız ön avlu, duvar, kapılar, odunluk, girişin sağındaki üç ağaç, bahçe eşyaları, duvar lambaları, sol yandaki sebze bahçesi, garaj ve arka bahçe farklıdır, geri kalan veri aynı baytlardır. SHA-256 değerleri sırayla:

```text
f14ac8295e8ac65ca28e466547c0e5c1448fb0474c1577e0db8fe819a220886c
d64b98fb78ef701c3f790b644501e6d68bddc8ec711eeace17ea048f6bdbc3af
```

2. `assets/ufuk.jpg` aynı turun dağ dokusudur. Tarayıcıda yalnız ufuk küresinde gösterilir. `assets/walk.bin` görsel geometriye eklenmeyen yardımcı zemindir. İkisi de `world.lock.json` ile doğrulanır.
3. `referanslar/Dag-Evi-Kat-Planlari.pdf` 28 sayfa içerir. İlk dört sayfada yerleşimler, devamında 24 görsel bulunur. Tasarım farkı olduğunda mevcut model korunur.

## Dünya uzayı

Model +Y yukarı, metre birimlidir. Başlangıç noktası salondadır. Evin önünde yola bakınca Three.js +Z yönündesin. Hareket tablosu orijinal tasarım koordinatlarında santimetre tutar. X sağa, Y yola, Z yukarı artar. Harita açıları derece, Walk içindeki açılar radyandır. Yaw 0 arka bahçeye yönelir. Serbest kamerada YXZ sırası kullanılır.

```ts
// x, y, eye santimetre. GLB köküne ilave dönüş verme.
camera.position.set((x - 470) / 100, eye / 100, (y - 425) / 100)
camera.rotation.set(pitch, -yaw, 0, 'YXZ')
```

| Alan | Yürüyüş Z | Yerleşim |
| --- | ---: | --- |
| Bahçe | yaklaşık −49 cm | Arka bahçe Y < 0, duvarı Y −1742'de. Kamelya ve ateş çukuru +X tarafında, sauna ve sıcak havuz −X tarafında. Sauna zemini −33 cm |
| Garaj | −44 cm | X < 0. Mavi araç, atölye ve yıkama köşesi, iç bağlantı Y ≈ 655. Penceresi yok |
| Giriş | 0 cm | X ≈ 0–1000, Y ≈ 0–850. Mutfak, salon, hol, portmanto ve duşsuz WC |
| Üst kat | 306 cm | Çocuk ve ebeveyn odaları, giyinme, ebeveyn ve ortak banyo, kapalı çamaşır dolabı |
| Çatı | 612 cm | X < 370 çalışma alanı, X > 605 sinema. Sahanlık ortada |

Yürüyüş güzergâhları için `src/world.ts` tek kaynaktır. Her `stops` kaydı ad, menü grubu, x, y, kat yüksekliği, yaw ve pitch içerir. Menüdeki bahçe ayrı bir bina katı değildir. Bir görüş noktasının 45 cm çevresinde en yakın geçerli bakış noktasının adı gösterilir. Daha uzakta bölge adı kullanılır.

Ekrandaki ad `Place` üzerinden gelir. Yürürken yeni ad 60 cm boyunca geçerli kalırsa, dururken 0,25 saniye sonra yazılır. Konum seçilince ve menü açılınca hemen kesin ada geçer. Başlangıç bakışı `home` kaydıdır, `Walk` kurucusu ve "Başlangıca dön" düğmesi aynı kaydı kullanır.

Altı görüş noktasının adı, bulunduğu bölgeden farklıdır. Noktadan 45 cm uzaklaşınca bölge adı yazılır:

| Görüş noktası | Bölge |
| --- | --- |
| Dağ manzarası | Arka bahçe |
| Sauna | Arka bahçe |
| Mutfak | Salon |
| Yemek alanı | Salon |
| Merdiven (giriş katı) | Mutfak |
| Çamaşır dolabı | Üst kat holü |

Arka bahçe, yan bahçe, odunluk, sebze bahçesi ve ardiye listede yoktur. Buralarda listede vurgu olmaz, pencerenin üstündeki "Buradasın" satırı bölgeyi yazar.

## Ön avlu ve kapılar

| Parça | Yer (cm) |
| --- | --- |
| Ön duvar | Y 1620. Eski çit Y 1331'deydi. Ev kapısından bahçe kapısına 7,7 m |
| Yan ve arka duvarlar | X −1464, X 1844 ve Y −1742. Hepsi ön duvarla aynı: taş, başlık, meşe dikme ve iki koyu ray |
| Bahçe kapısı | X 500–635, tek kanat, menteşe X 502 |
| Araç kapısı | X −615…−177, çift kanat, menteşeler X −613 ve X −179 |
| Odunluk | Merkez (1712, 804), açık yüzü −X yönünde eve bakar |
| Çıra bölmesi | X 1640–1794, Y 507–661, odunluğun soluna bitişik, yarı boyda, ince yarılmış odunla dolu |
| Kütük ve balta, odun sepeti | (1478, 800) ve (1528, 918) |
| Köpek kulübesi, mama kapları | (1742, 1345) ve (1650, 1285), kapısı −X yönünde |
| Ağaçlar | X 1007, 1175, 1482, Y 1489. Eski yerleri Y 1097'ydi |
| Boyalı lastikler | Yolun iki yanında: mavi (237, 1250), mercan (898, 1250). Çapları 125 cm |
| Duvar lambaları | Sekiz ayağın başlığında fener, taş duvarın iç ve dış yüzünde iki direk aralığında bir gömme lamba. Kendi düğümlerindedir: `Duvar lambaları`. Çevrelerine ışık vermezler |
| Sebze bahçesi | Garajın solu, X −1442…−736, Y −60…880, ortada Y 390–480 enine yol. Duvardan garaja: mısır, sırık fasulye, ağda salatalık, sonra domates, biber ve karalahana |
| Serender (ardiye) | Merkez (−1222, 1338), açık yüzü +X yönünde araç yoluna bakar. Altı alet ve tohum yeri, içine girilir, ortada asılı fener. Taş yol araç yolundan gelir, X −1047'den bahçeye iner |
| Kaldırılan ağaç | Garajın önünde, (−790, 1075) çevresindeydi |

Eşyalar `scripts/avlu-esya.mjs`, lambalar `scripts/avlu-lamba.mjs`, sebzeler `scripts/avlu-bostan.mjs`, serender `scripts/avlu-serender.mjs`, çizim araçları `scripts/avlu-sekil.mjs` içindedir. Yeri değişen eşyanın `src/nav-patches.ts` içindeki `blocks` kaydını da değiştir, `tests/map.test.mjs` yürünen yerde duran eşyayı bulur.

Kanatlar GLB içinde ayrı düğümdür: `kapi-bahce`, `kapi-arac-sol`, `kapi-arac-sag`. Başlangıç noktaları menteşedir. `src/gates.ts` onları döndürür, `Walk.stops` kanada çarpmayı denetler. Kapı ziyaretçiden uzağa açılır, yolunda duran biri varsa bekler. Konum ve boy iki dosyada da yazılıdır, `tests/map.test.mjs` eşleştiklerini denetler.

## Arka bahçe, sauna, ateş çukuru ve kamelya

Bahçe dağ yönünde 10 m uzadı: eski ahşap çitin yerine Y −1742'de taş duvar geldi, bank onun önüne taşındı. Ağaçlar, çiçekli çalılar ve yol lambaları kaldırıldı. Taş yol X 511 çizgisinde düz biçimde banka kadar sürer. Y −1074'te aynı hizadan sola saunaya, sağa ateş çukuruna birer kol ayrılır. Saunanın arkasıyla sol duvar arasında yalnız bir kişinin geçeceği 86 cm vardır.

| Parça | Yer (cm) |
| --- | --- |
| Sauna | X −1364…−944, Y −1590…−830, uzun yüzü +X yönünde, cepheye dik. Terası X −809'a kadar |
| Giriş kapısı | `kapi-sauna`, X −951, menteşe Y −1009, Y −1099'a kadar |
| Dinlenme odası | Y −1245'e kadar. Bornozlar ve oturma yeri −X duvarında, duş (−1286, −1178), soba (−1004, −922) |
| Soba | Ön duvarın içinde. Odun içeriden atılır, ateşi terastan da camın arkasında görünür |
| Sıcak oda | Y −1245…−1590, kapısı `kapi-sicak-oda`, menteşe X −976. Üç basamak −X duvarında, su teknesi (−1119, −1560), sıcak taşlar (−999, −1535) |
| Odunluk | Saunanın eve bakan ucunda, Y −830…−682, çatı altında, zemini −45 |
| Odun kırma yeri | Kütük (−1006, −612), sehpa (−1172, −614) |
| Sıcak havuz | Ortası (−570, −1418), yarıçapı 112, sıcak odanın önünde. Taş zemini X −809…−334, Y −1576…−1164. Üç yuvarlak basamağı eve bakar, çıkılır; kenardan suya geçilmez |
| Havuz sobası | (−412, −1418), kapağı +X yönünde. Yanında odunluğu (−414, −1503) |
| Ateş çukuru | Ortası (1490, −1074), taş terasının yarıçapı 300, zemini −45. Sauna yolunun hizasında, ağzı −X yönünde yola açık |
| Ateş başı oturma grubu | Üçer kişilik iki ahşap kanepe: dağ tarafında Y −1257, duvar tarafında X 1673. Eve bakan yanda iki koltuk, Y −888. Köşede çay sehpası, sağ önde (1680, −884) odunluk |
| Kamelya | Taş zemini X 1270…1791, Y −281…81, mutfak kolu X 1000…1270, Y −112…81, yüksekliği −31. Direkler X 1297 ve 1764, Y −262 ve 63 |
| Yemek köşesi | Masa X 1603…1703, Y −212…2. Köşe bankının sırtı yol tarafında Y 54'te, bahçe duvarı yanında X 1757'de. Üç sandalye −X yanında, biri dağ ucunda |
| Mangal | X 1001…1140, Y −14…58, evin köşesine yaslı, ağzı dağa bakar. Eski şömine kaldırıldı |
| Dış mutfak | Tezgâh X 1250…1490, Y −10…52, lavabosu (1339, 21), üstünde raflı ahşap siper |
| Yan geçit | Mangalla tezgâh arasında 107 cm. Taş yol X 1195 çizgisinde evin yanından gider, Y 1138'de ön bahçe yoluna bağlanır |

Gövde `scripts/avlu-sauna.mjs`, içi `scripts/avlu-sauna-ic.mjs`, odunlar `scripts/avlu-sauna-odun.mjs`, ışığı `scripts/avlu-sauna-isik.mjs`, sıcak havuz `scripts/avlu-havuz.mjs` içindedir. Sauna kendi planında çizilir, `AWAY` kadar dağ yönüne, `ASIDE` kadar sol duvara kaydırılır. Havuzun yeri `TUB` kaydıdır, basamakları `src/nav-patches.ts` içindeki `stairs` ile yürünür. Yeri değişirse `src/nav-patches.ts`, `src/gates.ts` ve `src/world.ts` kayıtlarını da değiştir. Yeni düğümler: `Sauna`, `Sauna eşyaları`, `Sauna çevresi`, `Odun kırma yeri`, `Sıcak havuz`, `Sıcak havuz eşyaları`, `kapi-sauna`, `kapi-sicak-oda`.

Ateş çukuru `scripts/avlu-ates.mjs`, oturma grubu `scripts/avlu-ates-oturma.mjs` içindedir. Yeri `PIT` kaydıdır, iki yan yol da onun Y değerinden geçer. Yeri değişirse `src/nav-patches.ts` ve `src/world.ts` kayıtlarını da değiştir. Düğümleri: `Ateş çukuru`, `Ateş çukuru eşyaları`, `Ateş çukuru çevresi`. Eski yeri (1314, −533) çimdir.

Kamelya `scripts/avlu-cardak.mjs`, mutfak ve mangal `scripts/avlu-cardak-mutfak.mjs`, yemek köşesi `scripts/avlu-cardak-sofra.mjs` içindedir. Bu dosyalarda z taş zeminden sayılır. Yan yolun çizgileri `scripts/avlu.mjs` içindeki `SIDE` kaydıdır. Yer değişirse `src/nav-patches.ts` ve `src/world.ts` kayıtlarını da değiştir. Düğümleri: `Çardak`, `Çardak eşyaları`, `Çardak çevresi`.

## Garaj

| Parça | Yer (cm) |
| --- | --- |
| İç yüzler | X −597…−8, Y 75…838, zemin Z −44, tavan Z 284, kirişler Z 262–278 |
| Kepenk | X −560…−202, Y 831, açıklığın üstü Z 203. Kutusu Z 203–250, düğmesi (−176, 844) |
| Araç | BMW 218i Gran Coupe, 452,6 × 180 × 142, ortası X −382, burnu Y 711'de yola bakar. Plaka 53 LAZ 53 |
| Floresanlar | X −512, −252, −112 boyunca, Y 116–784, kirişlerin arasına gömülü |
| Atölye | Sağ tezgâh X −81…−8, Y 161–549. Arka tezgâh X −593…−83, Y 76–148. Tabure (−110, 354) |
| Yıkama köşesi | Sol duvar: süpürgeler Y 206–282, ray Y 300–640, kovalar Y 430–466, hortum Y 706, elektrik süpürgesi (−572, 744), yıkama makinesi (−572, 800) |
| Kış lastikleri, yangın tüpü | X −176…−34, Y 813–844 ve (−20, 742) |

Özgün garajdan zemin, basamaklar, tavan, kirişler ve kapı dikmeleri durur. Kalanı `scripts/avlu-garaj.mjs` ve yanındaki dosyalar kurar. Malzemeler ışıksızdır, floresan ışığı ve gölgeler `scripts/avlu-isik.mjs` içinde köşe renklerine işlenir. Yeni düğümler: `Garaj düzeni`, `BMW 218i Gran Coupe`, `garaj-kepenk`.

Kepenk `src/gates.ts` içindeki `Shutter` ile 238 cm yükselir. 188 cm'yi geçince altından yürünür, altında biri varken bu boyda bekler. Z 206'nın üstünde kalan bölümünü `src/scene.ts` çizmez, çünkü kutunun içine sarılır.

## Hareket ızgarası

- Sıra `[kat][satır][sütun]`. `walk.bin` üç katman × 600 × 720 adet little-endian Int16, toplam 2.592.000 bayt. `patch()` bellekte 930 satır × 845 sütuna uzatır: ilk sütun X −1500, ilk satır Y −1800, son satır Y 1916. Aşağıdaki ofset dosya içindir, bellekte kat adımı 785.850'dir. −2000 girilemeyen alanı gösterir.
- Dosyada sütun `round((x + 1000) / 4)`, satır `round((y + 800) / 4)`. Ofset `kat * 432000 + satır * 720 + sütun`. Yükseklik santimetre olarak saklanır. En yakın izinli yüksekliğin farkı 22,5 cm'den küçük olmalıdır. Her alt adım en çok 1,7 cm.
- Eşik geçişleri ön kapıda X 538–611, Y 844–864. Arka kapıda X 451–576, Y −12–4. Garajda X −12–5, Y 624–687. Yerel boşluklar görsel GLB değiştirilmeden kapatıldı.
- Merdiven ilk kolu X ≈ 288 ve Y 515→786. Sahanlıkta X ≈ 396'ya dön. Y 786→455 ile üst kata geç. Üst kattan çatıya aynı düzende ikinci merdiven var. Ana katlar arası yükseklik 306 cm, ara sahanlık 153 cm, tek basamak yaklaşık 17 cm.
- Ham yüzey katmanları statik geometri üzerinde düşey ve yatay ışınlarla çıkarıldı. Eşik, korkuluk, geçiş payı ve erişilebilirlik kontrolleri uygulanan sonuç bu pakete eklendi. Ağın yeniden üretilmesi gerekmez. Oturum sırasında kullanıcıyı katman indeksine sabitleme. Sahanlıklarda yükseklik sürekliliğini koru.
- Yerel zemin düzeltmeleri `src/nav-patches.ts` içindedir ve yükleme sırasında bellekteki ağa eklenir. `walk.bin` değişmez. `patches` yeni yürünür alanları (merdiven altı, uzayan ön ve arka bahçe, eski çit, odunluk ve ağaç yerleri, sauna; `over` eski zeminin üstüne yeni döşeme yazar), `blocks` yeni engelleri, `stairs` sıcak havuzun basamaklarını tutar. Duvarın altı hiç açılmaz.
- Genişliği ve engelleri ancak küçük testlerle değiştir. Görsel kayıtla hareket kısıtı farklı şeylerdir. Modeli veya ufku düzeltme amacıyla sahne dışına taşıma.

## Dosya akışı

`assets` → `scripts/assets.mjs` → `public/world` → Vite → `dist/world`.

Kaynaklar proje kökünde kalır. Gzip içeriği hash içeren .bin adlarıyla sunulur. Uygulama gerekiyorsa sıkıştırmayı dosya inerken bir kez açar, boyutu ve Web Crypto erişilebiliyorsa SHA-256 değerini denetler. Model `GLTFLoader.parseAsync` ile yüklenir. Bu bir dosya aktarım optimizasyonudur. Kaynak geometri azaltılmaz. Üretim kontrolü iki paketi yeniden açar ve ham dosyalarla bayt bayt karşılaştırır.
