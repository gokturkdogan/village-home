# Geliştirme kaynakları

Aşağıdaki bağlantılar uygulamanın çalışması için gerekmeyen resmî başvuru kaynaklarıdır.

- [Claude Code · Proje talimatları](https://code.claude.com/docs/en/memory)
- [Claude Code · Proje komutları ve argümanlar](https://code.claude.com/docs/en/skills)
- [Three.js · GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)
- [Vercel · Vite](https://vercel.com/docs/frameworks/frontend/vite)
- [Vercel · vercel.json](https://vercel.com/docs/project-configuration/vercel-json)
- [Vercel · Node.js sürümleri](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## Aktaş köyünün verisi

`src/aktas-veri.ts` ve `scripts/aktas-uzak-veri.mjs` 31 Aralık 2026'da aşağıdaki kaynaklardan bir kez üretildi. Uygulama ve derleme bu adreslere bağlanmaz.

| Ne | Kaynak | Not |
| --- | --- | --- |
| Yolların çoğu, köy sınırı, mevki adları, bazı yapılar | [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap katkıcıları | ODbL 1.0. Menüde Ayarlar, Kaynaklar sayfasında adı yazar, kaldırma |
| Çatıların yeri, ölçüsü ve rengi, orman, çay ve toprak alanları, tek ağaçlar, haritada olmayan yollar | Esri World Imagery uydu görüntüsü | Görüntünün kendisi projede yoktur, üstünden elle ve betikle çizildi |
| Yükseklik | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), bu bölgede SRTM | Yaklaşık 30 m çözünürlük. Yamaçtaki küçük basamaklar görünmez |

Cepheler, kat sayıları, çeşme, direkler ve araçlar bu kaynaklarda yoktur, çizimdir. İnce mevkii yolunun, ona Soğuksu tarafından çıkan yolun, dört yoldan vadiyi dolanıp son evlere giden yolun, mezarlıklı çataldan aşağı inen yolun, dört yoldan evin tepesine gelen yolun ve onun yanındaki briket evin evleri, duvarları ve eşyaları ev sahibinin araba camından ve yürürken çektiği fotoğraflara göre çizildi, fotoğrafların kendisi projede yoktur. Vadi yolunun üstündeki çay tepesinin biçimi, çayı ve ağaçları ev sahibinin 2 Ocak 2027'de verdiği dört videodan ve bir fotoğraftan ölçüldü, onlar da projede yoktur. Yalnız briket evin cephesi, karşısındaki taş duvar ve avludaki taş yığını bu fotoğraflardan düze açılıp kaplama yapıldı (`assets/doku/briket.webp`). Kamuya açık veya ticari bir yayından önce Esri görüntüsü üstünden çizim yapmanın koşullarını ayrıca denetle.

## Köyün fotoğrafları

`assets/doku/` içindeki kaplamalar 1 Ocak 2027'de aşağıdaki fotoğraflardan bir kez hazırlandı. `briket` dışında hepsi CC0'dır: ad yazma zorunluluğu yoktur, değiştirilip dağıtılabilir. Uygulama, derleme ve `npm run model` bu adreslere bağlanmaz.

| Kaplama | Fotoğraf | Kaynak |
| --- | --- | --- |
| `kabuk` | bark_brown_02 | [Poly Haven](https://polyhaven.com/license) |
| `kiremit`, `sac`, `tugla` | roof_09, box_profile_metal_sheet, large_red_bricks | Poly Haven |
| `siva`, `kir` | painted_plaster_wall, worn_mossy_plasterwall | Poly Haven |
| `tas`, `kuru-tas`, `tahta` | rock_wall_17, rock_wall_10, weathered_brown_planks | Poly Haven |
| `beton`, `cakil` | dirty_concrete ve cracked_concrete_02, rocky_trail | Poly Haven |
| `orman` | forest_leaves_04 ve forest_leaves_02 | Poly Haven |
| `cayir` | Grass001 ve forrest_ground_01 | [ambientCG](https://docs.ambientcg.com/license/), Poly Haven |
| `yaprak`, geniş yapraklar | LeafSet001, 005, 009, 014, 017, 022, 024, 025 | ambientCG |
| `yaprak`, ladin, eğrelti, ısırgan ve çiçekler | fir_tree_01, fern_02, nettle_plant, dandelion_01, celandine_01 | Poly Haven |
| `briket` | Ev sahibinin 4 fotoğrafı, 2 Ocak 2027: `scripts/briket-foto.py` cepheyi, duvarı ve taşları düze açar | Ev sahibi |
| `pencere` | Fotoğraf yok, betik çizer: perdeler, oda ve araba içi | |

Yeniden üretmek için Python, Pillow ve numpy gerekir: `python3 scripts/koy-foto.py <kaynak klasörü> [yuzey|pencere|yaprak]`. Betik eksik fotoğrafları klasöre indirir. `yaprak.webp` modele girer, aynı resmin küçüğü olan `yaprak.png` dosyasını `scripts/koy-doku.mjs` uzak ağaçları çizerken okur.

## Ses kayıtları

`assets/ses/` içindeki kayıtlar 1 Ocak 2027'de Wikimedia Commons'taki aşağıdaki dosyalardan bir kez hazırlandı: kesildi, süzüldü, seviyesi ayarlandı, sürekli olanların ucu başına bağlandı. Uygulama ve derleme bu adreslere bağlanmaz. CC BY kayıtlarında sahibinin adı ve lisansı ayarlar penceresinde yazar, kaldırma.

| Dosya | Kayıt | Sahibi | Lisans |
| --- | --- | --- | --- |
| `karatavuk` | [Turdus merula (06 02 16).ogg](https://commons.wikimedia.org/wiki/File:Turdus_merula_(06_02_16).ogg) | Taka | CC BY 2.5 |
| `kizilgerdan` | [Erithacus rubecula chirping.ogg](https://commons.wikimedia.org/wiki/File:Erithacus_rubecula_chirping.ogg) | Amada44 | CC BY 3.0 |
| `guguk` | [Cuculus canorus v01.ogg](https://commons.wikimedia.org/wiki/File:Cuculus_canorus_v01.ogg) | Σ64 | CC BY 3.0 |
| `baykus` | [Tawny owl calling at night in Tuntorp, Brastad, Sweden.ogg](https://commons.wikimedia.org/wiki/File:Tawny_owl_calling_at_night_in_Tuntorp,_Brastad,_Sweden.ogg) | W.carter | CC BY 4.0 |
| `kuslar` | [20090610 0 ambience.ogg](https://commons.wikimedia.org/wiki/File:20090610_0_ambience.ogg) | nille | Kamu malı |
| `circir` | [Nature sounds ambience in a Dordogne pond.ogg](https://commons.wikimedia.org/wiki/File:Nature_sounds_ambience_in_a_Dordogne_pond.ogg) | Glaneur de sons | CC BY 3.0 |
| `ates` | [Campfire sound ambience.ogg](https://commons.wikimedia.org/wiki/File:Campfire_sound_ambience.ogg) | Glaneur de sons | CC BY 3.0 |
| `cesme` | [Fountain in toulouse.ogg](https://commons.wikimedia.org/wiki/File:Fountain_in_toulouse.ogg) | aldor | Kamu malı |
| `ari` | [Bee sounds near Cologne, Germany - reinsamba.wav](https://commons.wikimedia.org/wiki/File:Bee_sounds_near_Cologne,_Germany_-_reinsamba.wav) | reinsamba | CC BY 3.0 |

Köpeğin sesleri 2 Ocak 2027'de Freesound'daki gerçek şivava kayıtlarından aynı yolla hazırlandı. Hepsi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) lisanslıdır, ad yazmak şart değildir, yine de ayarlar penceresinde yazar. Kaynak olarak sitenin açık ön dinleme dosyaları (MP3) kullanıldı.

| Dosya | Kayıt | Sahibi |
| --- | --- | --- |
| `havlama` (10 havlama) | [Chihuahua Barking.wav](https://freesound.org/people/ritaclare/sounds/353106/) | ritaclare |
| `sizlanma` (5 sızlanma) | [Chihuahua Whines](https://freesound.org/people/Mewsel/sounds/208031/), [Chihuahua Puppy Whine](https://freesound.org/people/AustinXYZ/sounds/350593/) | Mewsel, AustinXYZ |
| `soluma` | [20170520 Chihuahua Dog Breathing Heavily](https://freesound.org/people/kijjaz/sounds/393570/) | kijjaz |

Yeniden üretmek için Python, numpy ve ffmpeg gerekir: `python3 scripts/ses-kayit.py <kaynak klasörü>`, köpek için `python3 scripts/ses-kopek.py <kaynak klasörü>`. Rüzgâr, yaprak, su kabarcığı, adım, kapı, kepenk, lastik ve motor kayıt değildir, `src/ses-alet.ts` ve `src/motor.ts` üretir.

## Arabalar

`assets/218i/` içindeki 2021 BMW 218i Gran Coupé SketchUp modelini kullanıcı verdi, yanında lisans dosyası yoktur. Oyundaki BMW ondan üretilir. Ondan önce kullanılan BMW M235i xDrive Gran Coupé (F44) modeli `assets/f44/` içinde durur ve artık okunmaz, onu da kullanıcı vermişti. Sürüşün hedefleri M235i'nindir (beygir, tork, ağırlık, vites oranları, 0-100, son hız, dönüş çapı) [BMW Group basın bilgisi](https://www.press.bmwgroup.com/belux/article/attachment/T0301792FR/440075) ile [auto motor und sport teknik verisinden](https://www.auto-motor-und-sport.de/fahrbericht/bmw-m235i-xdrive-gran-coupe-m-performance/technische-daten/) alındı. Kamuya açık veya ticari bir yayından önce modelin ve BMW markasının kullanım hakkını ayrıca denetle.

`assets/l200-2019/L200.glb` [Mitsubishi L200 Double Cab](https://sketchfab.com/3d-models/mitsubishi-l200-double-cab-91514abc6abe4621abd7928af4e44e9b) modelidir, yapan Nieve5677, lisans [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (dosyanın kendi künyesinden). Kullanıcı verdi. Oyundaki L200 ondan üretilir: sadeleştirilir, kapıları ayrılır, renkleri tamamlanır, kabini yeniden döşenir. Kabinin parçaları gerçek arabanın [Auto Express](https://www.autoexpress.co.uk/mitsubishi/l200/107661/new-mitsubishi-l200-2019-review-pictures) sayfasındaki fotoğraflarına bakılarak sayıyla çizildi, fotoğrafların kendisi depoda ve oyunda yoktur. Yapanın adı ve lisansı oyunda yazar, kaldırma. Ondan önceki L200 modeli `assets/l200/` içinde durur ve artık okunmaz.

`assets/isuzu/` içindeki Isuzu kamyonet modelini de kullanıcı verdi, yanında lisans dosyası yoktur. Modelin izni için aynı denetim Isuzu'da, marka için ikisinde de geçerlidir. Isuzu'nun motor değerleri (4JA1, turbosuz 2.5 dizel) [Barrington Diesel Club 4J](https://barringtondieselclub.co.za/isuzu/isuzu-4j.html) ve [4JA1](https://barringtondieselclub.co.za/isuzu/isuzu-4ja1-4jh1-tc.html) sayfalarından, L200'ünkiler (önceki kasanın 2.5 DI-D motoru, 178 beygir, otomatik) [auto-data.net](https://www.auto-data.net/en/mitsubishi-l200-iv-double-cab-facelift-2010-2.5-hp-di-d-178hp-automatic-18120) ve [autodata1.com](https://www.autodata1.com/en/car/mitsubishi/l200/l200-2010-25-hp-di-d-178-hp-automatic/m:amp) sayfalarından alındı. Vites oranları yaklaşıktır. Motor sesleri kayıt değildir, `src/motor.ts` üretir.

`assets/raptor/Raptor.glb` içindeki Ford F-150 Raptor modelini kullanıcı verdi (`ford-f-150-raptor`, Sketchfab'dan dışa aktarılmış). Yanında lisans dosyası yoktur, içindeki adlar bir oyun modundan geldiğini düşündürür. Yapanı ve izni belli olmadan kamuya açık veya ticari bir yayında kullanma. Motor ve vites değerleri gerçeğine yakın seçilmiştir, resmî kaynakla karşılaştırılmadı.

`assets/transit/Transit.glb` içindeki Ford Transit L2H2 modelini kullanıcı verdi (`ford-transit-l2h2.zip`). Yanında lisans dosyası yoktur, yapanı bulunamadı. Dosyanın içindeki ad (`Ford_Transit_(Mk5f)_PanelVan_L2H2_HQinterior_2018`) satılan modellerin adlarına benzer. Yapanı ve izni belli olmadan kamuya açık veya ticari bir yayında kullanma, Ford markası için de ayrıca denetle. Ölçüler ile motor değerleri (2.0 EcoBlue, 170 PS, 390 Nm, altı vites, dönüş çapı 11,9 m) [Ultimate Specs](https://www.ultimatespecs.com/car-specs/Ford/147994/Ford-Transit-2020-Kombi-L2H2-330-20-EcoBlue-170HP.html) sayfasındandır. Vites oranları, son hız ve 0-100 yaklaşıktır.

`assets/egea/Egea.glb` [Fiat Tipo / Egea](https://sketchfab.com/3d-models/fiat-tipo-egea-d08a2c634d814a3194265a7a733b76e7) modelidir, yapan [KOElkastasbers](https://sketchfab.com/koelkastasbers), lisans dosyanın kendi künyesine göre [Sketchfab Standard](https://sketchfab.com/licenses). Kullanıcı verdi. Yapanın adı oyunda yazar, kaldırma. Bu lisans Creative Commons değildir, modelin dosya olarak paylaşılmasına izin vermeyebilir: depoyu veya siteyi kamuya açmadan önce lisans metnini ve satın alma ya da indirme kaydını denetle, Fiat markası için de ayrıca bak. Motor değerleri (1.6 Multijet II, 130 beygir, 320 Nm, 0-100 9,6 saniye, 212 km/h) [auto-data.net](https://www.auto-data.net/en/fiat-egea-356-facelift-2020-1.6-multijet-ii-130hp-43992) sayfasındandır. Vites oranları, dönüş çapı ve dingil aralığı yaklaşıktır, resmî kaynakla karşılaştırılmadı.

`assets/hilux/Hilux.glb` [Toyota Hilux Revo Prerunner 2021](https://sketchfab.com/3d-models/toyota-hilux-revo-prerunner-2021-04ae6d8e07e84f55a9e1d7e3261be171) modelidir, yapan [Asadawut.Kaewma](https://sketchfab.com/Asadawut.Kaewma), lisans [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (dosyanın kendi künyesinden). Kullanıcı verdi. Oyundaki Hilux ondan üretilir: gerçek boyuna büyütülür, direksiyonu ve kabini sola alınır, kapıları ayrılır, ekranları ve plakaları değişir, az görünen parçaları sadeleştirilir. Yapanın adı ve lisansı oyunda yazar, kaldırma. Toyota markası için ayrıca denetle. Soldan direksiyonlu kabinin düzeni [CarGuide.ph](https://www.carguide.ph/2020/06/heres-our-first-look-at-left-hand-drive_4.html) sayfasındaki fotoğraflarla karşılaştırıldı, fotoğrafların kendisi depoda ve oyunda yoktur. Motor ve vites değerleri (2.4 D-4D, 150 beygir, 400 Nm, altı vites) [Toyota UK teknik verisi](https://media.toyota.co.uk/wp-content/uploads/sites/5/pdf/220217M-Hilux-Tech-Spec.pdf), [Toyota RC şanzıman](https://wikipedia.com/wiki/Toyota_RC_transmission) ve auto-data.net ([2.4 D-4D 4WD](https://www.auto-data.net/tr/toyota-hilux-extra-cab-viii-2.4-d-4d-150hp-4wd-24137), [2024 2.4d 4x4](https://www.auto-data.net/tr/toyota-hilux-double-cab-viii-facelift-2024-2.4d-150hp-4x4-51426)) sayfalarındandır. Ağırlık ve dönüş çapı yaklaşıktır, kaynakla karşılaştırılmadı.

## Köpek

`assets/chihuahua/Dog-Chihuahua.glb` [Dog-Chihuahua](https://sketchfab.com/3d-models/dog-chihuahua-84a3f9020b3a4788986bc1d525324c4e) modelidir, yapan thanatosforest, lisans [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) (dosyanın kendi künyesinden). Kullanıcı verdi. Oyundaki köpek ondan üretilir: küçültülür, sadeleştirilir, kullanıcının köpeğinin fotoğrafına göre boyanır ve iskelet, ağız içi, dil ve göz kapağı eklenir. Yapanın adı ve lisansı oyunda yazar, kaldırma. Lisans ticari kullanıma izin vermez: ticari bir yayından önce modeli değiştir veya yapandan izin al. Fotoğraf depoda durmaz, yalnız renkleri okundu.

## Lisans

Bu projedeki ev modeli, ufuk, yürüyüş ağı ve referans PDF'si bu çalışma için sağlanan proje varlıklarıdır. Bunlara üçüncü taraf kütüphanelerin lisansları uygulanmaz. Kamuya açık yeniden dağıtım lisansı eklenmedi. Üretimde kullanılan bağımlılıkların lisansları derleme sırasında `dist/world/licenses` altına kopyalanır. Geliştirme araçları için ilgili npm paketlerindeki lisansları incele.
