# Dağ Evi · çalışma sözleşmesi

Kullanıcıya Türkçe yanıt ver. Ürün, teslim edilen evin içinde birinci şahıs bakışıyla serbestçe yürünen, masaüstü ve telefonda açılan tek oyunculu Three.js uygulamasıdır. Çalışan kodu geliştir, baştan proje üretme.

## Değişmezler

1. Kullanıcının son talebi ve açık kararları geçerlidir. Alınmış onayı tekrar isteme. Yalnız inceleme istenirse dosya değiştirme.
2. Yayındaki sahne `assets/Dag-Evi-2.glb`. `scripts/avlu.mjs` onu özgün `assets/Dag-Evi.glb` dosyasından üretir (`npm run model`). Kullanıcının istediği değişiklik dışında oda, kat yüksekliği, yön, mobilya, doku, renk ve ölçek korunur. Ölçeksiz PDF yalnız görsel bağlamdır.
3. Özgün GLB'yi değiştirme. Model değişikliği yalnız kullanıcı isteyince `scripts/avlu.mjs` içinde yapılır, sonra `world.lock.json`, `src/scene.ts` üçgen sayısı ve `tests/map.test.mjs` bilerek güncellenir. Blender'dan yeniden dışa aktarma, küçültme veya yeniden örnekleme yapma. Blender görsel kontrol içindir. Yerine örnek ev koyma. Üretim derlemesi kaynakla aynı baytları verir. Eşitlik hatasını SHA kaydını veya testi değiştirerek çözme. Engeller `Walk` ve ayrı yürüyüş verisiyle çözülür.
4. Statik Vite + Three.js + TypeScript, Node 24, npm kilidi, hedef Vercel. Sunucu, veritabanı, hesap, API anahtarı, kullanıcı takibi, dış model servisi, silah ve çatışma ekleme.
5. Önce ölç. Başarılı özelliği yeniden yazma. İlgisiz refaktör, paket yükseltmesi ve bağımlılık ekleme. Kullanıcının yerel değişikliklerini koru.
6. İstenmedikçe commit, push, yükleme veya dağıtım yapma. İzin varsa yalnız istenen Vercel ortamı ve proje kapsamını kullan.
7. Çalıştırmadığın komuta başarılı deme. Ekran, cihaz, FPS ve dağıtım sonucunu ölçmeden bildirme. Öykünmeyi fiziksel cihazdan ayrı yaz.

## Kod haritası

| Dosya | İçerik |
| --- | --- |
| `src/world.ts` | Kat, 28 konum, `room` (bulunulan kat ve bölge), `Walk` (çarpışma, hareket) |
| `src/nav-patches.ts` | Yürüyüş ağına yerel düzeltmeler ile ön ve arka bahçe uzantısı |
| `src/genis.ts` | Evin ve bahçenin eski plandan geniş plana kayması. Model ve yürüyüş ağı aynı kaydı kullanır |
| `src/aktas.ts` | Gerçek Aktaş köyünün (Rize, Pazar) yamacı, örtüsü, yolları ve çatıları. Verisi `src/aktas-veri.ts`, elle değiştirilmez, içeriğini dökme |
| `src/koy.ts` | Köyün planı: yollar, evler, cami avlusu, direkler, eşyalar, ağaçlar ve çay. Model ve `Walk` aynı kaydı kullanır |
| `src/ince.ts` | İnce mevkii yolunun fotoğraflardan alınmış planı: genişlikler, düzlükler, evler, çay çitleri, ağaçlar, direkler, eşyalar. `src/koy.ts` ve `src/cevre.ts` okur |
| `src/yamac.ts` | Soğuksu tarafından İnce çatalına çıkan yolun 35 fotoğraftan alınmış planı: yolun yükseklikleri, dik kıyılar, rampalar ve avlular, evler, çay, ağaçlar, direkler, duvarlar, eşyalar, sarmaşık, ıslak beton. `src/koy.ts` planları birleştirir |
| `src/vadi.ts` | Dört yoldan (İnce) vadiyi dolanıp son evlere çıkan yolun 36 fotoğraftan alınmış planı: dereye inen viraj (`SWING`), dere ve yolun altındaki kanalı (`BROOK`), yolun sağındaki çay vadisi (`DALE`), kaba inşaatın ayrımı, rampa ve avlu, evler, çay, ağaçlar, direkler, duvarlar, eşyalar, yapraklar |
| `src/inis.ts` | İnce'deki mezarlıklı çataldan (kulübenin sağından) inen yolun ve aşağıdaki iki kolunun 21 fotoğraftan alınmış planı: yolların çizgisi (`COURSE`) ve yükseklikleri, kıyılar, rampa ve avlular, altı yapı, çay, ağaçlar, direkler, duvarlar, bahçe, eşyalar |
| `src/tepe.ts` | İnce'den (dört yol) evin tepesine gelen yolun 43 fotoğraftan alınmış planı: geniş çatal, tepenin eteğini dolanan düz kol (`COURSE`), sağa dönen köy yolu, evin yolu (`DRIVE`), evin tepesi (`HILL`), yükseklikler, kıyılar, çay, kış ormanı, mezarlar, eşyalar. Köy evden 13,5 m aşağıdadır (`RAISE`, `src/aktas.ts`), planlar yüksekliği ondan önceki sayılarla yazar |
| `src/bitki.ts` | Modeldeki bitki örneklerini ziyaretçinin çevresinde çoğaltır |
| `src/koy-esya.ts`, `src/koy-isik.ts` | Köyün araçlarını, odunlarını ve kovanlarını yamaca oturtur · camda ve boyada gökyüzü, duvarda ve çatıda yağmur izi ile yosun, betonda leke, kenar toprağı ve su |
| `src/cevre.ts` | Bahçe duvarının dışındaki zemin: yükseklik, üçgen ağ, engeller, yürünen yer |
| `src/doors.ts` | Evin on iki kapısının yeri ve ölçüsü: beşi giriş katında, beşi üst katta, ikisi çatı katında |
| `src/gates.ts` | Evin kapıları, bahçe ve araç kapısı, garaj kepengi, saunanın iki kapısı, üst kattaki çamaşır bölümünün dört kapağı: açılma, çarpışma, yakınlık |
| `scripts/avlu.mjs` | Özgün GLB'den yayındaki modeli üretir. Eşyalar `avlu-esya.mjs`, lambalar `avlu-lamba.mjs`, sebzeler `avlu-bostan.mjs`, ön odunluk `avlu-odunluk.mjs`, serender `avlu-serender.mjs`, çizim araçları `avlu-sekil.mjs`. Garaj `avlu-garaj.mjs`, atölye `avlu-atolye.mjs`, yıkama köşesi `avlu-yikama.mjs`, bunların çizimi ve ışığı `avlu-kati.mjs`, `avlu-isik.mjs`. Sauna `avlu-sauna.mjs`, içi `avlu-sauna-ic.mjs`, odunluğu `avlu-sauna-odun.mjs`, ışığı `avlu-sauna-isik.mjs`. Sıcak havuz `avlu-havuz.mjs`. Ateş çukuru `avlu-ates.mjs`, oturma grubu `avlu-ates-oturma.mjs`. Kamelya `avlu-cardak.mjs`, mutfağı ve mangalı `avlu-cardak-mutfak.mjs`, yemek köşesi `avlu-cardak-sofra.mjs`. Bahçenin dışındaki zemin ve yollar `avlu-cevre.mjs` |
| `scripts/koy*.mjs` | Köyü kurar (`ev-genis.mjs` çağırır). Yerleştirme ve malzemeler `koy.mjs`, evler, cami ve İndra `koy-bina.mjs`, evlerin ortak parçaları `koy-ev.mjs`, caminin parçaları ve tabela yazısı `koy-yapi.mjs`, çeşme, odun, kovan, tabela ve direkler `koy-esya.mjs`, arabalar ve traktör `koy-arac.mjs`, ağaçlar, çay, çalılar ve otlar `koy-agac.mjs`, resimler `koy-doku.mjs`, çizim araçları `koy-sekil.mjs`. İnce mevkii yolu `ince-*.mjs`: dört yoldaki beyaz ev `ince-beyaz.mjs`, öbür evler `ince-evler.mjs`, eşyalar ve direkler `ince-esya.mjs`, ortak araçlar `ince-ortak.mjs`. Ona aşağıdan çıkan yol `yamac-*.mjs`: evler `yamac-evler.mjs` ve `yamac-evler-2.mjs`, çay alım yerleri `yamac-alim.mjs`, eşyalar ve duvarlar `yamac-esya.mjs`, kıyıdaki sarmaşık `yamac-ortu.mjs`, ortak araçlar `yamac-ortak.mjs`. Vadiyi dolanan yol `vadi-*.mjs`: evler `vadi-evler.mjs` ve `vadi-evler-2.mjs`, eşyalar ve duvarlar `vadi-esya.mjs`, sondaki avlu `vadi-avlu.mjs`, dere ve kanalı `vadi-dere.mjs`, iki panelvan `vadi-arac.mjs`. Çataldan inen yol `inis-*.mjs`: evler `inis-evler.mjs` ve `inis-evler-2.mjs`, duvarlar ve bahçe `inis-esya.mjs`, avluların eşyaları ve ladinler `inis-avlu.mjs`, ortak araçlar `inis-ortak.mjs`. Evin tepesine gelen yolun eşyaları ve saç damlı evi `tepe-esya.mjs`. Fotoğraf kaplamalar `assets/doku` içindedir, `koy-foto.py` onları bir kez elle üretir (Python). Uzak tepeler ve deniz `aktas-uzak.mjs` (verisi `aktas-uzak-veri.mjs`) |
| `scripts/ev-*.mjs` | Evi büyütür ve giriş katını yeniden döşer (`avlu.mjs` çağırır). Büyütme `ev-genis.mjs`, kabuk ve kirişler `ev-ic.mjs`, mutfak `ev-mutfak.mjs`, salon `ev-salon.mjs`, soba `ev-soba.mjs`, kanepe ve berjer `ev-koltuk.mjs`, vestiyer ve hol `ev-giris.mjs`, misafir WC `ev-wc.mjs`, merdivenin ve ana girişin yeni yeri `ev-merdiven.mjs`, iki merdivenin tek parça camları `ev-merdiven-cam.mjs`, basamak LED'leri ve merdiven duvarlarının ışığı `ev-merdiven-led.mjs`, kapı kanatları `ev-kapi.mjs`, dış cephe kaplaması `ev-cephe.mjs`, ortak eşyalar `ev-esya.mjs`, ışık `ev-isik.mjs`, üst katın ışığı `ev-ust.mjs`, çocuk odası `ev-cocuk.mjs`, ebeveyn bölümü ve üst katın yeni duvarları `ev-ebeveyn.mjs` (yatak odası `ev-ebeveyn-oda.mjs`, giyinme `ev-ebeveyn-giyinme.mjs`, banyo `ev-ebeveyn-banyo.mjs`, ortak çizimler `ev-ebeveyn-ortak.mjs`, ayna görüntüleri `ev-ebeveyn-ayna.mjs`), üst katın ortak yerleri `ev-ortak.mjs` (duşakabinli banyo `ev-ortak-banyo.mjs`, çamaşır bölümü ve dört kapağı `ev-camasir.mjs`, holün yolluğu `ev-yolluk.mjs`), çatı katı `ev-cati-ic.mjs` (ölçüler `ev-cati-olcu.mjs`, dıştan çatı `ev-cati.mjs`, iç kabuk `ev-cati-kabuk.mjs`, düzlemler `ev-cati-duzlem.mjs`, sahanlık `ev-cati-sahanlik.mjs`, ortak eşyalar `ev-cati-esya.mjs`, çalışma odası `ev-calisma.mjs`, masası `ev-calisma-masa.mjs`, kasası `ev-calisma-kasa.mjs`, koltuğu `ev-calisma-koltuk.mjs`, barı `ev-calisma-bar.mjs`, ekranları `ev-calisma-ekran.mjs`, ekran yazısı `ev-yazi.mjs`, sinema `ev-sinema.mjs`, perdesi, yansıtıcısı ve ses dolabı `ev-sinema-perde.mjs`, hoparlörleri `ev-sinema-ses.mjs`, PS5 standı `ev-sinema-oyun.mjs`, pufları ve sehpası `ev-sinema-puf.mjs`, büfesi `ev-sinema-bufe.mjs`, LED'leri `ev-sinema-led.mjs`, ortak şekilleri `ev-sinema-sekil.mjs`), GLB araçları `ev-glb.mjs` ve `ev-parca.mjs` |
| `src/scene.ts` | İndirme, SHA, GLTF, ufuk, çözünürlük, çizim (`draw` yürürken, `hover` köye havadan) |
| `src/araclar.ts` | Dört arabanın kaydı (BMW, Isuzu, L200, Raptor): varsayılan yeri (`home`, Raptor'da yoktur: yalnız çağrılınca gelir), ölçüsü, motoru, vitesleri, kapıları, sesi. Yeni araba buraya eklenir |
| `src/araba.ts` | Bir arabanın hareketi: motor, vites, lastik, fren, yay, çarpışma, kapılar. Sayıları `src/araclar.ts` verir. Çizim bilmez |
| `src/surus.ts` | Arabaların hepsi (`cars`) ve kullanılanı (`car`): binme, inme, oturulan yer, direksiyon ve dış kamera, arabadaki tuşlar |
| `src/cagir.ts` | Menüden (G) çağrılan arabanın duracağı yeri seçer: evden ve bahçeden garajın önü, orası doluysa evin önündeki yol, köyde yanındaki yol veya açık düzlük, ormanda en yakın yol |
| `src/harita.ts` | Sol alttaki yuvarlak harita (`createMap`) ve menüdeki büyük harita (`createAtlas`): önizleme ve tam ekran. İkisi aynı çizimi kullanır |
| `src/menu.ts` | Esc ile açılan tam ekran menü: Harita, Kontroller, Ayarlar sayfaları, tam ekran harita, menüdeki tuşlar. İlk ekranın Ayarlar, Hakkında, Kaynaklar sayfaları aynı sayfalardır (`data-alone`) |
| `src/ucus.ts` | Köyün havadan görünüşleri: yükleme ekranının dört resmi (`views`) ve ilk ekranın uçuşu (`flight`). Kamera İnce'nin karşısındaki yamaçtan bakar, dik ekranın ayrı kadrajı vardır (`tall`) |
| `src/araba-model.ts`, `src/araba-ekran.ts`, `src/kamyonet-ekran.ts` | Arabaların çizimi: garaj ve gök yansıması, farlar, gölge, uzaktaki sade hâlleri · BMW'nin göstergeleri ve harita ekranı · kamyonetlerin ibreleri |
| `src/ses.ts` | Sesin girişi: ilk basışta başlar, menüde susar, ses düzeyi. Karıştırıcı, yankılar ve kayıtların yüklenmesi `src/ses-masa.ts`, rüzgâr, kuşlar, ateş, su, adım ve kapılar `src/ses-cevre.ts`, motor, lastik ve kapı sesiyle arabalar `src/ses-araba.ts` |
| `src/motor.ts` | Motorun sesi, krank dönüşünden örnek örnek üretilir. Her arabanın sesi `src/araclar.ts` içindeki `voice` kaydıdır: dizel vuruntusu, turbo, egzoz. `src/ses-islemci.ts` onu tarayıcının ses kolunda koşar. Tarayıcı bilmez, Node'da ölçülür |
| `src/ses-yer.ts`, `src/ses-alet.ts`, `src/ses-kayit.ts` | Bir yerin zemini, açıklığı, yankısı, ateş ve çeşmeleri ile lastiklerin hesabı · sayıyla üretilen sesler · `assets/ses` kayıtlarının yeri ve boyu. Kayıtları `scripts/ses-kayit.py` bir kez elle üretir (Python, ffmpeg). Sahiplerinin adı ayarlar penceresinde yazar, kaldırma |
| `scripts/araba*.mjs` | `npm run araba`: verilen `assets/218i/BMW-218i.skp` modelinden (SketchUp) `assets/F44.glb` üretir (evden ayrı dosya), boyayı maviye çevirir. SKP okuma `araba-skp.mjs`, kesme araçları `araba-kes.mjs`, boyalı sac `araba-sac.mjs`, GLB okuma ve yazma `araba-glb.mjs`. `assets/218i` değişmez |
| `scripts/kamyonet.mjs` | `npm run kamyonet`: verilen `assets/isuzu` modelinden `assets/Isuzu.glb` üretir. Kapıları `kamyonet-kapi.mjs` keser. Klasör değişmez |
| `scripts/l200.mjs` | `npm run l200`: verilen `assets/l200-2019` modelinden `assets/L200.glb` üretir, ters sarılmış üçgenleri düzeltir. Renkler `SURFACES` kaydındadır. Klasör değişmez. Yapanın adı oyunda yazar (CC BY), kaldırma |
| `scripts/raptor.mjs` | `npm run raptor`: verilen `assets/raptor` modelinden `assets/Raptor.glb` üretir, yedek tekerlekleri çıkarır. Renkler `SURFACES` kaydındadır. Klasör değişmez |
| `src/input.ts` | Klavye, fare kilidi, dokunma, joystick |
| `src/main.ts` | Yükleme ekranı, ilk ekran, oyun, ayarlar, pencereler, hata ekranı, kare döngüsü |
| `index.html`, `src/style.css` | Arayüz ve ekran boyutları |
| `src/sw.js`, `src/cevrimdisi.ts` | Kurulu uygulama (PWA): sayfayı ve evi cihazda saklama, güncelleme. `scripts/cevrimdisi.mjs` derlemeden sonra `dist/sw.js` yazar |
| `scripts/simge.mjs` | `npm run simge`: yükleme ekranının köy resimlerini modelden çeker (`src/acilis-*.jpg`), iOS açılış resimlerini ve simgeleri çizer (`public/simge`). `src/ucus.ts` değişince yalnız onlar: `npm run simge -- koy`. Ekran listesi `scripts/acilis.mjs`, ikonun çizimi `scripts/simge.svg` (yalnız ikon: `npm run simge -- ikon`). Çağırma menüsünün resimleri `src/cagir-*.jpg` (yalnız onlar: `npm run simge -- araba`) |
| `docs/HARITA.md` | Koordinat ve birimler. Yalnız harita işinde |

## Doğrulama

- `npm run ozet` · `npm run check`in tamamını koşar, kısa sonuç yazar. Kırılırsa sebebi gider, yeniden koş.
- `npm run tarayici -- [grup]` · üretim derlemesini gerçek Chrome'da dener. Gruplar ve ölçüm için `tarayici` skilli. Davranış veya görünüm değiştiyse ilgili grubu, iş bitince hepsini koş.
- Hata düzeltirken önce onu yakalayan dar testi yaz.

## Bağlam

- `rg -n` ile yeri bul, dosyanın yalnız ilgili satırlarını oku. Okuduğunu ve az önce yazdığını tekrar okuma. Bağımsız komutları tek çağrıda birleştir.
- `node_modules`, `dist`, `public/world`, `assets`, `referanslar`, `package-lock.json` içeriğini dökme. İkili dosyayı metin veya Base64 okuma. PDF'nin yalnız gereken sayfasını aç.
- Faz işi `/faz NN` ile yürür, adımları `.claude/skills/faz/SKILL.md` içindedir. Raporların, fazların ve Git geçmişinin tamamını yükleme.
- Bağlam sıkıştırılırken koru: açık görev, kullanıcı kararları, değişen dosyalar, ölçülen sonuçlar.
