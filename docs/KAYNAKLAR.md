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
| Yolların çoğu, köy sınırı, mevki adları, bazı yapılar | [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap katkıcıları | ODbL 1.0. Ayarlar penceresinde adı yazar, kaldırma |
| Çatıların yeri, ölçüsü ve rengi, orman, çay ve toprak alanları, tek ağaçlar, haritada olmayan yollar | Esri World Imagery uydu görüntüsü | Görüntünün kendisi projede yoktur, üstünden elle ve betikle çizildi |
| Yükseklik | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), bu bölgede SRTM | Yaklaşık 30 m çözünürlük. Yamaçtaki küçük basamaklar görünmez |

Cepheler, kat sayıları, çeşme, direkler ve araçlar bu kaynaklarda yoktur, çizimdir. Kamuya açık veya ticari bir yayından önce Esri görüntüsü üstünden çizim yapmanın koşullarını ayrıca denetle.

## Köyün fotoğrafları

`assets/doku/` içindeki kaplamalar 1 Ocak 2027'de aşağıdaki fotoğraflardan bir kez hazırlandı. Hepsi CC0'dır: ad yazma zorunluluğu yoktur, değiştirilip dağıtılabilir. Uygulama, derleme ve `npm run model` bu adreslere bağlanmaz.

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
| `pencere` | Fotoğraf yok, betik çizer: perdeler, oda ve araba içi | |

Yeniden üretmek için Python, Pillow ve numpy gerekir: `python3 scripts/koy-foto.py <kaynak klasörü> [yuzey|pencere|yaprak]`. Betik eksik fotoğrafları klasöre indirir. `yaprak.webp` modele girer, aynı resmin küçüğü olan `yaprak.png` dosyasını `scripts/koy-doku.mjs` uzak ağaçları çizerken okur.

## Lisans

Bu projedeki ev modeli, ufuk, yürüyüş ağı ve referans PDF'si bu çalışma için sağlanan proje varlıklarıdır. Bunlara üçüncü taraf kütüphanelerin lisansları uygulanmaz. Kamuya açık yeniden dağıtım lisansı eklenmedi. Üretimde kullanılan bağımlılıkların lisansları derleme sırasında `dist/world/licenses` altına kopyalanır. Geliştirme araçları için ilgili npm paketlerindeki lisansları incele.
