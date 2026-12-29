# Faz 07 · Yükleme, bellek ve kare hızı

**Amaç** · Önce ölç, sonra en etkili darboğazı kaldır. Donanımı ve hedef çözünürlüğü kaydet. Geometri ve görüntü bütünlüğü sabit.

**Oku** · `src/scene.ts`, `src/main.ts`, `scripts/assets.mjs`, `docs/HARITA.md`.

1. `npm run build` ve `npm run preview` kullan. Başlangıç paketindeki `?stats=1` çizim sayısını ve kare hızını gösterir. Bu görünüm durağan durumda da çizim isteyebilir. Normal modda ve ölçüm modunda davranış farkını belirt.
2. Soğuk ve sıcak yüklemede model aktarımı, gzip çözme, GLTF ayrıştırma, ilk görünür kare ve kontrolün açılışını ayrı izle. Dağ dokusu, font ve model yolu aynı kökenden gelmeli. Ağ panelinde ikinci bir tam GLB aktarımı olmamalı. İlk ölçümdeki yaklaşık 14,63 MB paket boyutunu esas al.
3. Salondan bahçeye, garajdan hole ve iki merdiven üzerinden sinemaya aynı yolu üç tur dene. Her koşuda en az 30 saniye hareket, cihaz / çözünürlük / tarayıcı, ortanca FPS ve p95 kare süresini raporla. Başlangıç hedefleri masaüstünde 60 ve telefonda 30 FPS. Bunlar doğrulanmış sonuç değildir.
4. Varsa sıkışmayı sırayla ele al. Açma işlemini asenkronlaştır, piksel oranını dinamik sınırla, sabitken çizimi durdur, görünmeyen grupları yalnız ispatlanabilir koşulda atla. Duvar arkasında kaybolan katlar, pencere manzarası ve merdiven görüşü yeniden incelensin. Paket uyarılarını saklamadan ölç. Aynı dosyanın değişmeden açılması zorunlu.
5. Tekrarlanan oda geçişlerinde renderer.info.memory değerlerini ve dinleyicileri kontrol et. Tek seferlik ısınma artışını sızıntı olarak yorumlama. Dar bellekli cihazda aynı anda birden fazla kopya tutma.

**Kabul** · Önce ve sonra ölçümleri aynı sahne koşullarında karşılaştırıldı. `npm run check` ham modelle eşitliği koruyor. Düşük kalan hedef, cihaz kısıtı ve kalan risk belgeli. Görüntü kırpılarak sahte performans kazancı yok.

**Teslim** · `reports/07.md` ve kanıta dayalı küçük düzeltmeler. Sırada `/faz 08` var.
