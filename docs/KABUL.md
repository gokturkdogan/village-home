# Kabul kontrol listesi

`npm ci` ardından `npm run check` çalıştır. `npm run preview` ile üretim çıktısını aç. Otomasyon başarısı görsel onay yerine geçmez. İlgili faz raporuna cihazı, tarayıcı sürümünü, çözünürlüğü, tarihi ve gerçek sonucu yaz.

| Kimlik | Eylem | Geçme ölçütü |
| --- | --- | --- |
| V01 | Yeni sekmede aç, "Oyuna başla"ya bas | Yükleme ekranında araba köy yolunda ilerler, resimler değişir. İlk ekranda köy üstten yavaşça döner. Ayarlar, Hakkında ve Kaynaklar onun üstünde açılır, Geri ile kapanır. Oyunun ilk karesinde model ve dağ dokusu doğru, bozuk doku yok |
| V02 | Kamera ile salon, mutfak ve bahçe arasında dön | Ortak geometri yerinde. Kapıdan dışarı ve tekrar içeri geçilir |
| V03 | Ön patika, garaj, atölye, hol arasında yürü | Araç ve çalışma tezgâhı engel. Kapı geçişleri açık |
| V04 | Alt kat ve üst katın iki U merdivenini iki yönde geç | Kafa tavandan geçmez, sahanlıkta kat atlamaz |
| V05 | Büyük haritadaki iğneleri dene, üst katların iğneleri için o kata çık | Zemin doğru, menü kapanıyor, görüş mobilya içinde başlamıyor |
| V06 | M ile menüyü aç ve kapat, oyunda Esc, menünün dört sayfası, Işınlan'daki Ev ve Koru, tarayıcı sekmesi değişimi ve on defa devam et | Esc menü açmaz, yalnız fareyi bırakır. Odak kaybolunca tuşlar serbest, fare kilidi yalnız kullanıcı eylemiyle |
| V07 | 390×844 ile 844×390 kullan | Dokunmatik alanlar ayrık. Dönüş sonrası zıplama ve taşma yok |
| V08 | İki parmakla ileri git ve dön | Ayrı parmaklar farklı eksenleri kontrol eder. Bırakınca durur |
| V09 | Model erişimini yerelde kes ve geri getir | Anlaşılır mesaj ve yeniden deneme vardır. Yanlış başarı veya boş ekran yok |
| V10 | Model eşitliğini ve dağıtımı denetle | GLB aynı. PDF, doküman, yerel ayarlar, API anahtarı ve ham kaynaklar dist içinde yok |
| V11 | Oyun fazı seçilmişse fotoğraf avını oyna | 6/6 yapılabilir. Duvardan, yan odadan ve tekrarlı puan alınmaz |
| V12 | Soğuk/sıcak yükleme ve aynı yolda 3 tur ölç | Gecikme, ortanca FPS, p95 kare süresi ve bellek bilgisi cihazla birlikte kaydedilir |
| V13 | Garajda BMW'nin dört kapısını aç, bin, kepengi ve araç kapısını açıp köy yoluna çık, geri dön, in. Bahçenin dışındaki yolda Isuzu ve L200 ile aynısını yap. Transit'i çağır, sürgülü kapısını ve iki bagaj kapısını aç, orta sıraya otur, sonra sür. Egea'yı ve Hilux'u çağır, dörder kapısını aç, sür | Kapılar duvara ve ziyaretçiye girmez. Araba duvardan, kapıdan, ağaçtan geçmez. Telefonda gaz, fren ve direksiyon aynı anda çalışır |
| V14 | Hoparlör ve kulaklıkla dinle: bahçede dur, yürü, salona girip teras kapısını aç, arabayla köye çık, tam gazdan gazı kes, beş arabanın motorunu karşılaştır, ayarlardan sesi kapat | Kuşlar yönünden gelir, kapalı evde boğulur. Motor devri ve vites anı kesintisiz izlenir, cızırtı ve kopma olmaz. iPhone'da sessiz anahtarıyla da dene |
| V15 | Bahçede, evin içinde, köyde yolda ve ormanda G ile menüyü açıp beş arabayı da çağır. M ile menüyü, oradan büyük haritayı aç, sürükle, yakınlaştır, bir noktaya basıp ışınlan. Telefonda iki parmakla yakınlaştır | Araba evden ve bahçeden çağrılınca garajın önünde, orası doluysa evin önündeki yolda, köyde yanında veya en yakın yolda boş yerde durur. İki haritadaki işaret bulunduğun yeri ve baktığın yönü gösterir |

Başlangıç için masaüstü Chrome veya Edge, Mac Safari, gerçek iPhone Safari ve Android Chrome üzerinde kontrol hedeflenir. WebGL 2 destekli tarayıcı gerekir. Mobil emülasyon ile fiziksel cihazı ayrı raporla. Uygulanamayan satırları gerekçesiyle açık bırak.
