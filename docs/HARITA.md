# Değişmez harita ve hareket verisi

## Öncelik

1. `assets/Dag-Evi.glb` önceki 3B turdan doğrudan kopyalanmış ikili kaynaktır, 37.197.136 bayt, değişmez. Yayındaki `assets/Dag-Evi-2.glb` bundan `npm run model` ile üretilir, 103.028.864 bayt. Önce bahçe ve garaj kurulur (`garden`), sonra ev her yandan 1 m büyütülür, merdiven ile ana giriş yer değiştirir, giriş katı yeniden döşenir ve çatı katı yenilenir, en sonda dış cephe kaplanır, bahçenin dışına Aktaş köyü kurulur (`widen`). Özgün dokular ve malzemeler aynı baytlardır, köyünkiler arkalarına eklenir. SHA-256 değerleri sırayla:

```text
f14ac8295e8ac65ca28e466547c0e5c1448fb0474c1577e0db8fe819a220886c
c87ef8848d64f252e1eaccf1ced0f77d9532c83608275feae0c987d5dd9a3a40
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
| Bahçe | yaklaşık −49 cm | Arka bahçe Y < −100, duvarı Y −1842'de. Kamelya ve ateş çukuru +X tarafında, sauna ve sıcak havuz −X tarafında. Sauna zemini −33 cm |
| Garaj | −44 cm | X < −100. Mavi araç, atölye ve yıkama köşesi, iç bağlantı Y ≈ 756. Penceresi yok |
| Giriş | 0 cm | X −100…1100, Y −100…950. Mutfak, yemek köşesi, salon, kapılı vestiyer, hol ve duşsuz WC |
| Üst kat | 306 cm | Çocuk odası, cam duvarlı ebeveyn odası, giyinme odası ve ebeveyn banyosu, duşakabinli ortak banyo, holün ucunda çamaşır bölümü |
| Çatı | 612 cm | X < 338 çalışma odası, X > 606 sinema odası. Sahanlık ortada, iki oda da kapılı |

Yürüyüş güzergâhları için `src/world.ts` tek kaynaktır. Her `stops` kaydı ad, kat, x, y, kat yüksekliği, yaw ve pitch içerir. Büyük haritadaki iğneler bu kayıttandır, ziyaretçinin katındakiler çizilir. Listedeki bahçe ayrı bir bina katı değildir. `room` bulunulan katı ve bölgeyi verir: bir görüş noktasının 45 cm çevresinde o noktanın, daha uzakta bölgenin adı.

Bulunulan yerin adı ekranda yazmaz, testler ve harita kullanır. Başlangıç bakışı `home` kaydıdır, `Walk` kurucusu onu kullanır.

Altı görüş noktasının adı, bulunduğu bölgeden farklıdır. Noktadan 45 cm uzaklaşınca `room` bölge adını verir:

| Görüş noktası | Bölge |
| --- | --- |
| Dağ manzarası | Arka bahçe |
| Sauna | Arka bahçe |
| Mutfak | Salon |
| Yemek alanı | Salon |
| Merdiven (giriş katı) | Salon |
| Çamaşır dolabı | Üst kat holü |

Arka bahçe, yan bahçe, odunluk, sebze bahçesi ve ardiye `stops` içinde yoktur, `room` onların yalnız bölge adını verir.

## Büyüyen ev

Ev her yandan 1 m büyüdü: eski plan X 0…1000, Y 0…850, yenisi X −100…1100, Y −100…950. Kapı, pencere ve eşya boyları değişmedi, yalnız duvar ve döşeme uzadı. Çatı sonradan yenilendi, ölçüleri aşağıda "Çatı katı" bölümündedir. Bahçe de her yandan 1 m büyüdü. Bahçedeki her şey, ait olduğu cepheyle birlikte kaydı, eve uzaklığı aynı kaldı. `tests/map.test.mjs` bunu ölçer.

Eski ve yeni yerler `src/genis.ts` içindedir: oda oda `rooms`, bahçede `outdoors`. Modeli `scripts/ev-genis.mjs`, yürüyüş ağını `src/nav-patches.ts` aynı kayıtla uzatır. `scripts/avlu-*.mjs` dosyaları bahçeyi hâlâ eski evin çevresine çizer, yalnız duvarlar, kapılar ve yollar yeni ölçüdedir. Bu belgedeki bütün sayılar yeni plandadır.

Giriş katının iç yüzleri X −81,5 ve 1083,4, Y −86 ve 935, tavanı Z 284:

| Yer | Dosya ve yer (cm) |
| --- | --- |
| Mutfak ve yemek köşesi | `scripts/ev-mutfak.mjs`. Dolaplar −X duvarında, evye −Y duvarında, ada X 66–184 ve Y 62–378, masa (365, 150) |
| Salon | `scripts/ev-salon.mjs`. Televizyon ünitesi ve ses sistemi X 1036–1084, Y 158–638. Kanepe X 666–852, Y 192–506 ve berjer (872, 17) `scripts/ev-koltuk.mjs` içinde. Kitaplık X 884–1084, Y 672–706 |
| Soba | `scripts/ev-soba.mjs`. X 972–1084, Y −86…126 |
| Vestiyer | `scripts/ev-giris.mjs`. X −81…445, Y 628…935. Gardırop ve açık askı X 388–445, ayakkabılık −X ucundan X 191'e kadar iç duvarda, boy aynası X 156 ön duvarda. Ana kapı, garaj kapısı ve salona açılan cam kapı buradadır |
| Hol | `scripts/ev-giris.mjs`. X 674…885. Ayna (780, 929), önü boş, altında 32 cm derin alçak konsol. WC kapısı buradadır |
| Misafir WC | `scripts/ev-wc.mjs`. X 899…1084, Y 719…935. Yüzen taş tezgâh X 1037–1084, Y 720–917, üstü Z 86, içine oyulmuş lavabo (1057, 791), kapının karşısında. Işıklı ayna Y 737–845, Z 118–196. Klozet (959,5, 917) pencerenin altında, rezervuar duvarı Y 917–935 ve Z 112, içinde rulo nişi. Havluluk −X duvarında. Alçak tavan Z 274, +X duvarında X 1075'ten sonrası ışık aralığı. Eski duvarlar levhaların arkasındadır, ışıkları yeniden hesaplanmaz. Duş yok |
| Merdiven camları | `scripts/ev-merdiven-cam.mjs`. Ön cephede çıtasız füme çift cam, ikisi de sahanlığın 12 cm üstünden başlar, saçağın altında aynı hizada, Z 585'te biter, X 105 cm eninde. Alttaki `Merdiven penceresi` X 506–611, Z 165–585. Üstteki `Çatı merdiveni penceresi` X 291–396, Z 471–585. Dış lataları X 261–426 arasında sundurma çatısından saçağa çıkar. Eski küçük pencerelerin yerindedirler |
| Basamak LED'leri | `scripts/ev-merdiven-led.mjs`. İki merdivende 18'er çizgi, her basamağın ön kenarının altında. Basamağa ve duvara düşen ışık köşe renklerine işlenir, merdiven duvarlarının sıva ışığı da burada hesaplanır |
| Merdiven, sundurma, ön cephe | `scripts/ev-merdiven.mjs`. Eski yerden kayma `src/genis.ts` içinde: merdiven `STAIR` = 215, ana kapı ve sundurma `ENTRY` = −300, bahçe kapısı ve giriş yolu `WAY` = −296,5 |
| Kapı kanatları | `scripts/ev-kapi.mjs`, ölçüleri `src/doors.ts` |
| Dış cephe | `scripts/ev-cephe.mjs`, düğümü `Dış cephe kaplaması`. Evin dört yanı ile garajın sol, arka ve ön duvarı tek kaplamadır: Z −54…66 bahçe duvarının taşı, Z 66–70 başlık, üstünde saçağa kadar kırık beyaz yatay yalı baskısı, köşelerde dikme, pencerelerde pervaz. Eski dış sıva sökülür, yalnız meşe çıtaların arkasında ve garajın içinde durur. Çıtaların hepsi aynı meşe tonundadır. Pencere yeri değişirse buradaki `windows` ve `holes` de değişir |

Üst katın bahçeye bakan odaları (`scripts/ev-ebeveyn.mjs`), zemin Z 306, tavan Z 590. Dosyalardaki yükseklikler bu zeminden sayılır:

| Yer | Dosya ve yer (cm) |
| --- | --- |
| Çocuk odası | `scripts/ev-cocuk.mjs`. X −87…262, Y −86…383. Yatak X −86…14, başı pencerede. Pencere bankı X 22–262, kitaplık X 232–262 ve Y −34…114, gardırop Y 114–257, kapının yanında ayakkabı bankı. Oyuncu masası ve bilgisayarı −X duvarında Y 231–379, koltuğu (16, 312), armut koltuk (92, 334). Ayılar, tren, orman tablosu ve stor özgündür. Kapısı X 132–236 |
| Ebeveyn odası | `scripts/ev-ebeveyn-oda.mjs`. X 275…1086, Y −86…300, yatağın durduğu girinti X 275–703 ve Y 383'e kadar. Yatak X 448–648, başı Y 373'te, cama bakar. Koltuklar (856, 62) ve (990, 62), konsol X 868–1040. Kapısı X 284–381 |
| Cam duvar | `Ebeveyn odasının camı` düğümü. X 275–1086, Z 306–590, Y −108…−94, iki dikmeli hafif füme çift cam. Uçlarında tül |
| Giyinme odası | `scripts/ev-ebeveyn-giyinme.mjs`. X 673…1086, Y 313…632, yatağın sağındaki X 745–845 geçidinden girilir. Camlı dolap −X, açık dolap +X duvarında, ayakkabılık X 862–1026, takı adası X 862–942 ve Y 428–538, makyaj masası X 884–1004 |
| Ebeveyn banyosu | `scripts/ev-ebeveyn-banyo.mjs`. X 673…1086, Y 645…935, giyinme odasından X 745–845 geçidiyle. Küvet (930, 876) pencerenin altında, çift lavabo +X duvarında Y 653–823, klozet çıtalı paravanın (Y 811–820) arkasında. Duş kabini yoktur |
| Ortak banyo | `scripts/ev-ortak-banyo.mjs`. X −87…230, Y 623…935. Duşakabin X −87…15 ve Y 765…935, cam kapısı Y 767–843'te açık durur. Lavabo ve ışıklı ayna ön duvarda X 40–224, klozet −X duvarındaki alçak duvarda, havlu dolabı X 4–72 kapının yanında. Penceresi X 20–109, Z 171–240 |
| Çamaşır bölümü | `scripts/ev-camasir.mjs`. X −87…−5, Y 396…608, holün −X ucunda. Çamaşır makinesi Y 534, kurutma makinesi Y 470, ikisi de tezgâhın altında kendi kapağının arkasında. Tezgâh Z 94, temizlik rafı Z 137, havlu rafı Z 184. İki yanında uzun dolaplar: solda süpürgeler, sağda ütü masası. Tavana yakın kapaklar sabittir |
| Holün yolluğu | `scripts/ev-yolluk.mjs`. X 107–548, Y 458–547, holün iki yönde de ortası. Nervürlü dokuma, üstünde kesik havlı renkli şekiller |

### Çatı katı

Ölçülerin tek kaynağı `scripts/ev-cati-olcu.mjs`. Zemin Z 612, odaların düz tavanı Z 884. Eğimli tavan ile döşeme arasında yaklaşık 110 cm'lik alçak duvar kalır.

| Yer | Dosya ve yer (cm) |
| --- | --- |
| Çatı, dıştan | `scripts/ev-cati.mjs`. Kırma çatı: uzun yanlar 0,7, kısa yanlar 0,9 eğimli, kiremit duvarın dış yüzünde Z 640'ta başlar. Oluk, iniş boruları, saçak tahtası ve taş baca buradadır |
| Güvercinlikler | Yalnız iki odanın yanında, mahyası Z 852. Çalışma odası −X ve sinema +X yanında, ikisi de Y 425'te. Ön ve arka cephenin çatısı düz eğimdir, güvercinlik yoktur |
| İç kabuk | `scripts/ev-cati-kabuk.mjs`. Duvarlar, lambirili eğimli tavan, güvercinliklerin içi, tavan ışıkları. Odaları `scripts/ev-cati-ic.mjs` sırayla kurar ve aydınlatır |
| Sahanlık | `scripts/ev-cati-sahanlik.mjs`. X 344–600, Y 51–615. Arka duvarda eğimin altında duvardan duvara sedir, Y 51–123. Solunda yalnız asılı raf X 344–371 ve Y 216–392, sağında tablo. Penceresi yoktur. Merdivenin başında çıkıntı yoktur |
| Çalışma odası | `scripts/ev-calisma.mjs`. X 18–332, Y 150–603, bar köşesi Y 760'a kadar. Işıklı masa X 24–328 ve Y 150–231, sunucu dolabı X 268–326. Masa ile kapı arasındaki duvar boştur. Masanın üstü ve tuz lambası `ev-calisma-masa.mjs`, yazı tipi `ev-yazi.mjs`, oyuncu kasası `ev-calisma-kasa.mjs` (X 294–324). Ekranların, kasanın ve fanların yeri `src/bilgisayar.ts` içindedir, çalışan bilgisayarı `src/bilgisayar-model.ts` çizer. Başına geçenin gözü (160, 260, 734), kalkınca yeri (140, 292), ışıklı koltuk (222, 284) `ev-calisma-koltuk.mjs` |
| Bar | `scripts/ev-calisma-bar.mjs`. Köşeyi duvardan duvara kaplar, X 18–232. Ön duvarda tavan 137 cm olduğu için arkasındaki tahta kaplama Y 702'dedir. Altı kapaklı yer dolabı Y 659–702 ve üstü Z 79, iki rafın üstü Z 111 ve 147, raflar eğimde biter. Raflarda yalnız viski şişeleri ve bardaklar durur, bütün LED'ler amberdir |
| Sinema odası | `scripts/ev-sinema.mjs`. X 612–982, Y 170–720. Her şeyin yeri buradadır, çizimleri `ev-sinema-*.mjs` içindedir. Duvar ve tavanın koyu renkleri `ev-cati-kabuk.mjs` `LOOKS.cinema` kaydındadır. Duvarda tablo yoktur |
| Sinema, perde | `ev-sinema-perde.mjs`. Resim 244 × 129 cm, özgün 1,89 oranında, ortası X 774, Z 612 + 105,5. Altında ses dolabı X 650–898. Yansıtıcı (774, 486), Z 858 |
| Sinema, ses | `ev-sinema-ses.mjs`. 7.2.4 düzeni: kuleler X 630 ve 918, orta hoparlör ses dolabında, yanlar Y 606 ve 582, arkalar X 664 ve 886, baslar (958, 288) ve (640, 692), dördü tavanda. Hiçbiri perdenin önünde durmaz, `tests/map.test.mjs` ışınla ölçer |
| Sinema, oturma ve oyun | İki puf (726, 552) ve (854, 552) `ev-sinema-puf.mjs`, aralarında sehpa (790, 520). PS5 standı (956, 201) `ev-sinema-oyun.mjs` |
| Sinema, büfe | `ev-sinema-bufe.mjs`. Pencerenin altında X 991–1041, Y 331–519, üstü Z 686. Mısır makinesi solda, camlı mini buzdolabı ortada. Pencerenin önü boştur |
| Sinema, LED | `ev-sinema-led.mjs`. Perdenin solu pembe, sağı mavi, oturma yerine doğru mor. Tavan kenarı, süpürgelik ve yıldızlı tavan aynı renk geçişini kullanır |

Çatıdaki odaların ortak eşyaları `scripts/ev-cati-esya.mjs`, düzlem kesme `scripts/ev-cati-duzlem.mjs` içindedir. Özgün modeldeki `Monitör` ve `Yardımcı ekran` resimleri dosyada durur ama kullanılmaz, yeni ekranlardaki yazılar geometridir.

Üç odanın ortak çizimleri `scripts/ev-ebeveyn-ortak.mjs` içindedir. Aynalardaki görüntüyü `scripts/ev-ebeveyn-ayna.mjs` bitmiş odalardan ışın izleyerek hesaplar, köşe renklerine yazar. Bakan kişinin yeri `mirror` çağrısındaki noktadır.

Ortak eşyalar `scripts/ev-esya.mjs`, ışık `scripts/ev-isik.mjs`, kabuğun ışığı ve kirişler `scripts/ev-ic.mjs`, üst katın ışığı `scripts/ev-ust.mjs`, GLB okuma ve kesme `scripts/ev-glb.mjs` ile `scripts/ev-parca.mjs` içindedir. Yeri değişen eşyanın `src/nav-patches.ts` içindeki `furniture` kaydını da değiştir.

| Kapı | Düğüm | Yer (cm) |
| --- | --- | --- |
| Giriş | `kapi-giris` | Y 945, X 211–331, menteşe X 211 |
| Teras, çift kanat | `kapi-teras-sol`, `kapi-teras-sag` | Y −96, X 426–601 |
| WC | `kapi-wc` | X 891,5, Y 725–817, menteşe Y 817 |
| Garaj | `kapi-garaj` | X −97,5, Y 706–807, menteşe Y 706 |
| Vestiyer, cam | `kapi-vestiyer` | Y 621, X 225–317, menteşe X 225 |
| Çocuk odası | `kapi-cocuk` | Üst kat, Y 389,5, X 133–235, menteşe X 133 |
| Ebeveyn odası | `kapi-ebeveyn` | Üst kat, Y 389,5, X 285–380, menteşe X 285 |
| Giyinme odası, füme cam | `kapi-giyinme` | Üst kat, Y 306,5, X 748–842, menteşe X 748. Öbür yanda açık kanat takı adasının yolunu kapatır |
| Ebeveyn banyosu, koyu meşe | `kapi-ebeveyn-banyo` | Üst kat, Y 638,5, X 748–842, menteşe X 748 |
| Ortak banyo | `kapi-ortak-banyo` | Üst kat, Y 615,5, X 106–203, menteşe X 203 |
| Çalışma odası, füme cam | `kapi-calisma` | Çatı, X 338, Y 431–529, menteşe Y 431, açık kanat merdivenin yolundan uzakta durur |
| Sinema odası, koyu | `kapi-sinema` | Çatı, X 606, Y 431–529, menteşe Y 431 |
| Sol dolap, sağ dolap | `kapi-dolap-sol`, `kapi-dolap-sag` | Çamaşır bölümü, X −6,4, menteşeler Y 604,4 ve Y 399,6, boyu 34 |
| Çamaşır makinesi, kurutma makinesi | `kapi-camasir`, `kapi-kurutma` | Çamaşır bölümü, X −6,4, menteşeler Y 565,4 ve Y 438,6, boyu 63 |

Hepsi kapalı başlar. Evin on iki kapısı ziyaretçiden uzağa açılır. Çamaşır bölümünün dört kapağı ayrı ayrı, `Gate.out` ile hep hole açılır, düğme bakılan kapağınkidir. Kapağın yolunda duran kişi kendiliğinden geri çekilir (`Gate.clear`), kapak ona takılmaz. `Gate.floor` kapının katıdır: üst kattaki biri alttaki kapıya çarpmaz ve düğmesini görmez.

## Ön avlu ve kapılar

| Parça | Yer (cm) |
| --- | --- |
| Ön duvar | Y 1720. Ev kapısından bahçe kapısına 8,3 m |
| Yan ve arka duvarlar | X −1564, X 1944 ve Y −1842. Hepsi ön duvarla aynı: taş, başlık, meşe dikme ve iki koyu ray |
| Bahçe kapısı | X 203,5–338,5, ortası ev kapısıyla aynı hizada (X 271). Tek kanat, menteşe X 205,5 |
| Giriş yolu | X 204–338. Bahçe kapısından basamaklara dümdüz iner, iki yanında dörder lamba: X 175 ve 370, basamakların önünde X 128 ve 414 |
| Evin önündeki yan yol | Y 1238 çizgisinde giriş yolundan evin sağ köşesine gider, orada X 1295 çizgisine bağlanır |
| Araç kapısı | X −715…−277, çift kanat, menteşeler X −713 ve X −279 |
| Odunluk | X 1711–1913, Y 731–1197, ortası Y 964, açık yüzü −X yönünde eve bakar. Özgün kulübe Y yönünde 120, yukarı 20 cm uzatıldı (`LONGER`, `HIGHER`), içindeki odunlar yenidir: `scripts/avlu-odunluk.mjs`, düğümü `Bahçe odunları` |
| Çıra bölmesi | X 1740–1894, Y 607–761, odunluğun soluna bitişik, yarı boyda, ince yarılmış odunla dolu |
| Kütük ve balta, odun sepeti | (1578, 900) ve (1628, 1018) |
| Köpek kulübesi, mama kapları | (1842, 1445) ve (1750, 1385), kapısı −X yönünde |
| Köpek (şivava) | Yeri (1796, 1562), kulübenin yola bakan yanında, başı eve ve gelene dönük. Gelen karşılanır, sonra köpek yerine döner. Ayrı dosyadadır: `assets/Kopek.glb`, aşağıda |
| Ağaçlar | X 1107, 1275, 1582, Y 1589 |
| Boyalı lastikler | Yan yolun önünde: mavi (568, 1350), mercan (998, 1350). Çapları 125 cm |
| Duvar lambaları | Sekiz ayağın başlığında fener, taş duvarın iç ve dış yüzünde iki direk aralığında bir gömme lamba. Kendi düğümlerindedir: `Duvar lambaları`. Çevrelerine ışık vermezler |
| Sebze bahçesi | Garajın solu, X −1542…−836, Y 40…980, ortada Y 490–580 enine yol. Duvardan garaja: mısır, sırık fasulye, ağda salatalık, sonra domates, biber ve karalahana |
| Serender (ardiye) | Merkez (−1322, 1438), açık yüzü +X yönünde araç yoluna bakar. Altı alet ve tohum yeri, içine girilir, ortada asılı fener. Taş yol araç yolundan gelir, X −1147'den bahçeye iner |
| Kaldırılan ağaç | Garajın önünde, (−890, 1175) çevresindeydi |

Eşyalar `scripts/avlu-esya.mjs`, lambalar `scripts/avlu-lamba.mjs`, sebzeler `scripts/avlu-bostan.mjs`, serender `scripts/avlu-serender.mjs`, çizim araçları `scripts/avlu-sekil.mjs` içindedir. Yeri değişen eşyanın `src/nav-patches.ts` içindeki `blocks` kaydını da değiştir, `tests/map.test.mjs` yürünen yerde duran eşyayı bulur.

Kanatlar GLB içinde ayrı düğümdür: `kapi-bahce`, `kapi-arac-sol`, `kapi-arac-sag`. Başlangıç noktaları menteşedir. `src/gates.ts` onları döndürür, `Walk.stops` kanada çarpmayı denetler. Kapı ziyaretçiden uzağa açılır, yolunda duran biri varsa bekler. Konum ve boy iki dosyada da yazılıdır, `tests/map.test.mjs` eşleştiklerini denetler.

## Aktaş köyü

Ev, Rize Pazar'a bağlı Aktaş köyünde, İnce mevkiinin güneyindeki tepede durur. Köyün yamaçları, yolları, çatıları ve ormanı gerçek yerlerinden alınmıştır, kaynakları [KAYNAKLAR.md](KAYNAKLAR.md) içindedir. Arazi 2,9 × 2,5 km'dir ve üstünde serbestçe yürünür, kenarına 60 m kala durulur. Köy evlerine girilmez.

Çimin yüksekliği denizden 407,8 m'dir, plandaki Z −49 buna eşittir. Köy, ev gerçekten tepede dursun diye ölçülen yerinden 13,5 m aşağıdadır: `src/aktas.ts` içindeki `RAISE` = 1350. Köyün plan dosyaları (`src/ince.ts` … `src/tepe.ts`) yükseklikleri eski sayılarla yazar, okuyan kod `RAISE` çıkarır. Bu belgedeki köy yükseklikleri çıkarılmış hâlidir. Yaw 0 (arka bahçenin baktığı yön) pusulada 100°'dir. Arkada Kaçkarlar, solda Karadeniz, −X tarafında köyün merkezi vardır. Eve ve bahçeye dokunulmaz: `npm run model` evin 71 düğümünü köyden önceki hâliyle aynı üretir.

| Dosya | İçerik |
| --- | --- |
| `src/aktas-veri.ts` | Ölçülmüş veri: yükseklik (20 m aralıkla), arazi örtüsü (5 m), yollar, çatılar, tek ağaçlar, köy sınırı. Elle değiştirilmez |
| `src/aktas.ts` | Bu veriyi açar: yamaç (`slope`), örtü (`share`), yollar (`ways`), çatılar (`roofs`), sınır (`border`) |
| `src/koy.ts` | Yamaçta ne durduğu: yollar (`roads`), evimizin yolu (`DRIVE`), 192 yapı (`houses`), direkler, eşyalar (`things`), cami avlusu (`YARD`), ağaçlar (`stands`, `planted`), çay (`tea`), mevkiler (`quarter`) |
| `src/ince.ts` | İnce mevkii yolunun 30 fotoğraftan alınmış planı: yol genişlikleri, düzlükler (`PADS`), eski evin önünde yolla bir düzlemdeki beton (`APRONS`), evler (`HOMES`), çay çitleri, ağaçlar, direkler ve eşyalar (`PIECES`). Dört yoldaki beyaz ev (83) ve karşısındaki eski ev (161) yakından çekilmiş 8 fotoğraftan ölçüldü |
| `src/yamac.ts` | O yola aşağıdan çıkan bölümün 35 fotoğraftan alınmış planı. Aynı kayıtlar, ek olarak yolun yükseklikleri (`RISES`), dik kıyılar (`BANKS`), kıyı bitkileri (`COVER`) ve ıslak beton (`WET`) |
| `src/vadi.ts` | Dört yoldan (İnce) vadiyi dolanıp son evlere çıkan yolun 41 fotoğraftan alınmış planı. Aynı kayıtlar, ek olarak teraslı evin altındaki viraj (`BEND`), o evin parkeli yokuşu (`SETTS`), köyün eşya listesinin en sonuna eklenenler (`LATER`), dereye inen viraj (`SWING`), dere ve yolun altındaki kanalı (`BROOK`), yolun dolandığı çay vadisi (`DALE`), dibinden budanmış çay (`PRUNED`), kaba inşaata inen ayrım (`COURSE`), dökülmüş yapraklar (`LEAVES`) ve çamur (`MUD`) |
| `src/inis.ts` | Mezarlıklı çataldan aşağı inen yolun ve iki kolunun 21 fotoğraftan alınmış planı. Aynı kayıtlar, ek olarak yolların çizgisi (`COURSE`), çıplak toprak (`SOIL`) ve gri beton bölgesi (`ours`) |
| `src/sirt.ts` | Dört yoldan kuzeye giden yolun 4 fotoğraftan alınmış planı. Aynı kayıtlar, ek olarak park yeri (`BAY`), haritada olmayan ev (`MORE`), açık bakışlar (`BARE`), karşı yamacın kış ormanı (`WINTER`). Yerler `spot(boyuna, sağa)` ile metredir |
| `src/tepe.ts` | İnce'den evin tepesine gelen yolun 43 fotoğraftan alınmış planı. Aynı kayıtlar, ek olarak evin tepesi (`HILL`), evin yolu (`DRIVE`), çay bahçesi (`GARDENS`), yabani yerler (`WILD`), açık bakışlar (`BARE`), yapraksız kış ormanı (`WINTER`), çamur ve su (`MUD`), çakılın başındaki toprak tepe (`MOUND`) |
| `src/kubbe.ts` | Vadiyi dolanan yolun üstündeki çay tepesinin dört videodan alınmış planı: video 1'in çekildiği yer (`EYE`), oradan görünen ufuk (`SKYLINE`), sırtın çizgisi, yükseklikleri ve iki yanının eğimi (`CREST`), yolun tepeyi dolanan parçası (`FOOT`), çay (`GARDENS`) ve sıra aralığı (`ROW`), ormansız yerler (`BARE`), ağaçlar (`TREES`), evin yanındaki yolun tırmanışı (`RISES`) |
| `src/briket.ts` | Mezarlarla İnce yolunun arasındaki briket evin (67) ve yanındaki yolun 4 fotoğraftan alınmış planı. Yerler `yard(boyuna, derine)` ile evin çerçevesinde santimetredir. Aynı kayıtlar, ek olarak yan yolun yükseklikleri (`LANE`), taş duvarlar (`WALLS`), kuru ot (`DRY`), otsuz toprak (`DUST`) |
| `src/cevre.ts` | Zeminin yüksekliği (`land`), üçgen ağ (`leaves`), engeller (`blocks`), yürünen yer (`meadow`), boş alan (`space`) |
| `src/bitki.ts` | Modeldeki bitki örneklerini oyunda yerlerine çoğaltır |
| `src/koy-esya.ts` | Araçları, odun yığınlarını ve kovanları modeldeki örneklerinden yamaca oturtur, arabaların rengini seçer |
| `src/koy-isik.ts` | Camda ve araba boyasında gökyüzü, duvarda yağmur izi, kiremitte ve taşta yosun, betonda leke, kenarda toprak ve yaprak, suda yansıma |
| `scripts/avlu-cevre.mjs` | Zemin ve yol yüzeyleri. Adı `Aktaş \| Zemin ` ile başlayan düğümler |
| `scripts/koy.mjs` | Yapılar, direkler, eşyalar (`Aktaş \| `), bitki örnekleri (`Örnek \| `), araç, odun ve kovan örnekleri (`Eşya \| `) |
| `scripts/ince-*.mjs` | O yoldaki evler ve eşyalar: dört yoldaki beyaz ev `ince-beyaz.mjs`, karşısındaki eski ahşap ev `ince-eski.mjs`, öbür evler `ince-evler.mjs`, eşyalar ve direkler `ince-esya.mjs`, ortak araçlar `ince-ortak.mjs` |
| `scripts/yamac-*.mjs` | Aşağıdan çıkan yolun evleri `yamac-evler.mjs`, `yamac-evler-2.mjs`, çay alım yerleri `yamac-alim.mjs`, duvarları ve eşyaları `yamac-esya.mjs`, sarmaşığı `yamac-ortu.mjs` |
| `scripts/vadi-*.mjs` | Vadiyi dolanan yolun evleri `vadi-evler.mjs`, `vadi-evler-2.mjs`, teraslı tuğla ev `vadi-teras.mjs`, çevresi `vadi-teras-avlu.mjs`, dere taşı ve parke `vadi-tas.mjs`, duvarları ve eşyaları `vadi-esya.mjs`, yolun sonundaki avlu `vadi-avlu.mjs`, dere ve kanalı `vadi-dere.mjs`, gri panelvan `vadi-arac.mjs` |
| `scripts/inis-*.mjs` | Çataldan inen yolun evleri `inis-evler.mjs`, `inis-evler-2.mjs`, duvarları ve bahçesi `inis-esya.mjs`, avluların eşyaları ve ladinler `inis-avlu.mjs`, ortak araçlar `inis-ortak.mjs` |
| `scripts/sirt-*.mjs` | Dört yoldan kuzeye giden yolun dört evi `sirt-evler.mjs`, eşyaları `sirt-esya.mjs` |
| `scripts/tepe-esya.mjs` | Evin tepesine gelen yolun eşyaları, duvarları ve saç damlı evi |
| `scripts/briket-*.mjs` | Briket ev `briket-ev.mjs`, duvarlar, yığınlar, mezarlar ve avlunun eşyaları `briket-esya.mjs`. Kaplamasını `briket-foto.py` fotoğraflardan bir kez elle üretir |
| `scripts/aktas-uzak.mjs` | Çevredeki tepeler (15 km'ye kadar) ve deniz. Yükseklikleri `scripts/aktas-uzak-veri.mjs` içindedir |

- Model ve `Walk` aynı kaydı okur. Bir yapıyı, eşyayı veya evimizin yolunu değiştirmek için `src/koy.ts` içindeki kaydı değiştir, `npm run model` çalıştır. `tests/koy.test.mjs` yolda duran evi, içinden geçilen eşyayı, zeminin deliğini, bahçeye taşan yamacı ve ulaşılamayan durağı bulur.
- Yapıların yeri, yönü, büyüklüğü ve çatı rengi uydu görüntüsünden alındı. Cepheleri, pencereleri ve kat sayıları ölçülmedi, yörenin evlerine göre çizildi (`scripts/koy-bina.mjs`). İnce mevkii yolundaki evler bunun dışındadır, onlar fotoğraflara göre çizildi. Caminin yeri büyük olasılıkla doğrudur, İndra Village'ın yeri yaklaşıktır.
- İnce mevkii yolu: mezarlıklı çataldan (−30300, −44100) çay tepesini dolanır, dört yola (−28000, −33500) çıkar, oradan evimize doğru (−21400, −27800) yükselir. Uydudan iki çatı gibi görünen dört yoldaki ev tektir (83, eski 84 `GONE` içinde). Fotoğraflar kışın çekildi, burada ağaçlar yapraklıdır, yalnız evin tepesine gelen yolun iki yanı ile dört yoldan kuzeye giden yoldan görünen vadi yapraksızdır (`WINTER`). Evlerin fotoğrafı olmayan arka yüzleri sade bırakıldı, mezar taşlarında ad yoktur. `tests/ince.test.mjs` bu yolu denetler.
- İnce çatalına aşağıdan çıkan yol: (−101200, −39600) noktasından çatala (−31200, −44300) kadar 900 m'den uzundur. Yükseklik verisi 20 m aralıklıdır, bu yüzden yolun inişi ve çıkışı fotoğraflardan kestirildi (`RISES`), iki yandaki arazi 60 m içinde ona uyar. Kazılmış dik kıyılar `BANKS` içindedir, yol kenarından 95 cm uzakta yükselir, betona taşmaz. Haritada korkuluğun içinden yola giren patika 10 m aşağıda tutulur (`APART`). Bulanık üç fotoğrafın (39, 42, 43) gösterdiği yerler yaklaşıktır. Plakalarda, mezar taşlarında ve kitabede gerçek yazı yoktur. `tests/yamac.test.mjs` bu yolu denetler.
- Vadiyi dolanan yol: dört yoldan (−28000, −33500) kaba inşaatın ayrımını, çardaklı terası ve çamurlu virajı geçer, (−30900, −11200) noktasındaki lambaya kadar neredeyse düz gider (ilk 60 m yüzde 6, sonrası yüzde 2-3), orada sola dönüp dereye iner, derenin üstünden geçince sağa kıvrılıp yüzde 13 ile tırmanır ve (−52500, −13300) çatalında biter. Çataldan soldaki rampa beyaz eve çıkar, düz yol vinçli avluya girer. Uydu çizgisi dere yatağındaki virajı keser, orada yol `SWING.line` çizgisini izler. Yükseklik haritası yolun sağını düz gösterir, fotoğraflarda orası yoldan 10-12 m aşağı inen çaylı bir vadidir: `shape` içindeki `dale` onu kazar, yolun iki kolu (`DALE.legs`) kenarına kadar yüksekliğini korur. Çitli iki mezar uzak kolun 6-8 m altında, çayın içindedir. Derenin yatağını `shape` içindeki `brook` kazar, betonun altına girmez, kanalın iki ağzı `menfez` eşyalarıdır. Dere fotoğraflarda yalnız kenardan görünür, yatağının yeri ve kanalın biçimi yaklaşıktır. Beyaz Transit yolun kenarında değil, kaba inşaata inen ayrımın üstünde durur (aşağıda, Transit). `tests/vadi.test.mjs` bu yolu denetler.
- Teraslı ev (157): virajın üstünde iki katlı kaba inşaat, önü yola, yanı yokuşun ağzına bakar. Merkezi (−30346, −21922), açısı 86,5, `z` terasın yüksekliğidir. Beş fotoğraf yoldan ve yokuştan çekildi, arka iki yüzü kimse görmedi, sade bırakıldı. Terası dere taşından bir duvar tutar, yokuş (`SETTS`) onun dibinden 3,6 m tırmanır. Uydu çizgisi virajı 2 m içeriden keser, orada yol `BEND.line` çizgisini izler. Eğimli dolgularda `Pad` kaydının `tilt` alanı ilk kenar boyunca santimetre başına yükselmedir. Fotoğrafta briket duvarın üstünde duran demir direkler ve tahta modelde yoktur. `tests/teras.test.mjs` denetler.
- Çataldan inen yol: ana yoldan (−30700, −44310) briket kulübenin sağından ayrılır, 8 m inip (−28160, −48380) virajına gelir. Düz kol briket ekin ve balkonlu uzun evin kalkan duvarının önünden geçip kemerli evde (−27620, −50820) biter. Sola dönen kol sağdaki rampayı ve bahçeyi geçer, yeşil çatılı son evin avlusundan ahşap ardiyeye (−33600, −47330) iner. Uydu çizgisi kulübenin solundan iniyordu, `COURSE` onun yerini alır. Çatalın kapısı, mezarları, kulübesi ve taflanı bu yüzden sola kaydırıldı (`src/ince.ts`). Yükseklikler fotoğraflardaki ufuk çizgisine göre kestirildi. Uzun evin avlusu (Z −11211) düz koldan bir kat aşağıdadır. Evlerin fotoğrafı olmayan yüzleri sade bırakıldı. `tests/inis.test.mjs` bu yolu denetler.
- Dört yoldan kuzeye giden yol: (−28200, −33690) noktasından başlar, 70 m sürer. Merdivenli tuğla evin yanında yüzde 15 ile iner, oradan sonra yüzde 4-5 ile neredeyse düz gider, mavi sundurmalı ev (solda) ile gri pembe evin (sağda) bitimine kadar uzanır. Ucunda ve iki yanında arazi düşer. Sağdaki evden hemen önce, 48. metrede sağa 5 m derinliğinde, 4,3 m eninde bir park yeri açılır (`BAY`, kullanıcı istedi, 4. fotoğrafta orada duran araba görünür). Uydudan tek çatı görünen 65 iki evdir: tuğla ev ve saçaklı gri ev (`MORE`). Kamera yerleri dört fotoğraftan birlikte çözüldü, yerler ve yükseklikler oradan okundu. Yolda araba yoktur, kullanıcı şimdilik kaldırttı (`minibüs` çizimi `scripts/ince-esya.mjs` içinde durur). Evlerin fotoğrafı olmayan arka yüzleri sadedir. Sırtın doğusu dar olduğu için yükseklik düzeltmesi 24-42 m içinde biter (`climb`). `tests/sirt.test.mjs` bu yolu, park yerini ve vadideki yeşil çatının tepeden göründüğünü denetler.
- Evin tepesine gelen yol: dört yoldan (−28290, −33130) 610 m boyunca çıkar. Beton yokuş mezarları geçer, çakıl yol çayın içinden sulu viraja (−17460, 1600) ve kış ormanından geniş çatala (−4798, 1940) gelir, Z −6934'ten −997'ye yükselir. Düz kol evin önünden geçmez: tepenin eteğini dolanır, yüzde 5-6 ile iner, arka bahçenin altından haritadaki eski yola (5570, −9350) bağlanır ve çimden 9,5-18 m aşağıda kalır. Uydu çizgisi orada bahçenin hemen arkasından geçiyordu, `COURSE` onun yerini alır. Sağ kol tepeyi dolanan köy yoludur, 90 m sonrası ((−43, 8436) noktasından öte) haritadaki gibidir. Evin yolu (`DRIVE`, 61 m) köy yolundan (−1000, 5547) sola ayrılır, kapıların önüne çıkar, fotoğraflarda yoktur, tasarımdır. Yükseklikler fotoğraflardan kestirildi (`RISES`). `tests/tepe.test.mjs` bu yolu denetler.
- Çakılın başındaki tepe (`MOUND`): yolun sağında, 130. ile 176. metre arasında. Yerini, biçimini ve genişliğini kullanıcı söyledi, yalnız 10. fotoğraf bir ucunu gösterir. Üstü yoldan 4,5 m yüksektir (üç araba). Yola bakan yüzü dik toprak duvardır (`FACE`, `flank`), kenarı `RIM` çizgisidir, kenarında çalılar durur. Kamyonların döndüğü genişlik solda olduğu gibi sağda da vardır (`BAY`, 150.-170. metre), duvar onun arkasından dolanır, çakıl yığını ve lastikler dibindedir. Arkası yaklaşık 20 m boyunca yumuşak iner ve çay tepesinin eteğine karışır (`foot`, `src/kubbe.ts`), baştan aşağı çaydır. Eskiden orada duran taflan duvarı kaldırıldı.
- Çay tepesi: vadiyi dolanan yolun üst tarafı, (−29400, −24100) noktasındaki tuğla evden (66, düzlüğü Z −5190) başlar, (−24640, −19060) noktasında Z −4295 ile yuvarlak bir tepe yapar, (−22050, −15900) boynuna iner ve çakıl yolun yanında yeniden yükselir. Yükseklik haritası bu tepeyi 8-12 m alçak gösterir, `shape` içindeki `dome` onu `CREST` çizgisinden kurar. Dört video ve bir fotoğraf bu yolda çekildi: 1 (kar) yakın koldan (−29479, −11255) karşı yamacı tarar, 5 (kar) uzak koldan (−28200, −17400) viraja bakar, 2, 3 ve 4 virajdan hemen önce ve virajda ileri bakar. Ufuk 1'deki açılara 26 noktada ortalama 0,2° içinde uyar, sınama için ayrılan 14 numaralı yol fotoğrafında fark 0,5°'dir. Ağaçların yeri panoramadaki açılarından, ikisi görünenlerinki iki bakışın kesişiminden okundu. Çay kıyıdaki çalıların üstünden sırta kadar sürer, sıralar 55 cm yükseklik arayla eş yükselti boyunca gider. Yolun üst tarafı vadi için kazılmaz (`above`). Arka yüzü çakılın başındaki toprak tepeye karışır. Yüksek gerilim direği tepenin arkasındaki çukurdadır, videoda ufukta görünmez. Videolara göre viraj uydu çizgisinden 5-7 m geniş olabilir, yol değiştirilmedi. `tests/kubbe.test.mjs` denetler.
- Briket ev (67): merkezi (−23766, −28853), açısı 110, zemini Z −6020, 9,6 m × 10,6 m. Dört fotoğrafın çekildiği yerler evin köşelerinden birlikte çözüldü. Yerler evin çerçevesinde okundu: `along` cephe boyunca yan yolun köşesinden vadiye, `deep` cepheden içeri. Cephe, taş duvarlar ve taş yığını fotoğrafların düze açılmış hâliyle kaplıdır (`assets/doku/briket.webp`). Yan yol evin yanında düz gider, arkada tırmanır (`LANE`). Karşısındaki dört parça taş duvarın arkasında çay, üstünde mezarlar durur. Mezarlık duvarının köşesi bu fotoğraflara göre 1,4 m kaydırıldı (`src/tepe.ts`). Avludan vadiye bakış açık kalsın diye balkonun ilerisindeki çay 1,4 m alçaktadır. Evin arka ve vadi yüzünü kimse çekmedi: oradaki pencereler ve duvar tasarımdır. Arkasındaki lacivert çatılı ev (160) 2. fotoğrafta oyundakinden yaklaşık 5 m alçakta görünür, yeri öbür yolun fotoğraflarından alındığı için değiştirilmedi. `tests/briket.test.mjs` denetler.
- Beton döküm derzleri `scripts/avlu-cevre.mjs` içinde yol ağına kesilir. Betonun köşe renginde alfa kenara yakınlığı (1 orta, 0 kenar), mavi suyu anlatır. Kırmızısı yeşiline yakın, biraz mavi bir gri ise gölgedeki betondur, su sayılmaz (`src/inis.ts` bölgesi).
- Zemin ağının gözü yollarda 1,7 m'dir, fotoğraflı yokuşta ve dik kıyıların yanında 85 cm'dir, uzakta büyür. Yol kenarları tam yol çizgisinden kesilir. Yollar yamaca yerleşir, betonun eğimi 0,32'yi, toprağınki 0,36'yı aşmasın diye düzeltilir. Birkaç dar bağlantı daha diktir.
- Duvarların çevresinde X −2100…2500, Y −2500…3000 düzdür (Z −49). Arka bahçeden dağ manzarası açık kalır, test bunu denetler.
- Yürüyüş ızgarasında olmayan yerde `Walk` yüksekliği `meadow(x, y)` ile bu ağdan alır. Yamaç −2000'in çok altına indiği için `meadow` girilemeyen yerde −1.000.000 verir. Izgarada ve `Walk.ground` içinde girilemeyen yer −2000 kalır.
- 95.000 orman ağacı ve çay ocakları dosyada tek tek yazılı değildir, `src/koy.ts` yerlerini hesaplar. 46 m'den yakın ağaç bütün yapraklarıyla, uzağı üç dik resimle çizilir. Çay 26 m içinde yapraklı, 80 m'ye kadar sade ocaklardır, ot ve çiçek 23 m içinde belirir, ötesinde zeminin resmi görünür.
- Köyün evleri 150 m'den uzakta yalnız duvar ve çatıyla çizilir (`… uzaktan`), en çok dört malzemeyle. Araçlar 110 m'den uzakta birkaç yüzdür, 900 m'den sonra çizilmez.
- `Çayır` ile başlayan 22 malzeme köyle eklendi. Fotoğrafları `assets/doku/` içindedir, kaynakları [KAYNAKLAR.md](KAYNAKLAR.md) içindedir. `Çay`, `Örtü` ve `Ağaç` resimlerini `scripts/koy-doku.mjs` modelin kendisinden çizer.
- Köyün duvar ve çatılarında köşe renginin alfası temizliktir: 1 yeni, 0 yağmur ve yosun içinde. `Köy camı` alfası lambadır: 1 yanan oda. `Köy boyası` ve `Köy parçası` alfası parlaklıktır: 0 lastik, 0,5 boya, 1 krom. Bu ikisinde köşelerin yönü (NORMAL) de vardır, ışıkları oyunda hesaplanır.
- Araç, odun yığını ve kovan modelde birer kez, planın başlangıcında durur. Yerleri `src/koy.ts` içindeki `things`, çarpışmaları oradaki `half` kutusudur.
- `Dag-Evi-2.glb` 100 MiB'nin altında kalmalıdır, GitHub daha büyüğünü almaz. Test payıyla denetler, sınırı 103.809.024 bayttır. Dosya sınıra 256 KB yakındır: modele yeni bir şey eklemeden önce yer aç. Bu yüzden `scripts/ev-glb.mjs` alansız ve üst üste çizilen üçgenleri atar, yüzde bir milimetreden yakın noktaları birleştirir, tekrarlanmayan resimlerin koordinatlarını iki baytla yazar, başı aynı olan nokta sıralarını bir kez saklar. İnce çıtaların görünmeyen yan yüzleri çizilmez (`board`, `scripts/sirt-evler.mjs`).
- `src/scene.ts` her kareyi iki kez çizer: önce uzaktaki araziyi, sonra 60 m'den yakını (`depths`). Böylece hem sıva ile duvar ayrılır hem de 15 km ötedeki tepeler titremez. Ev hiçbir zaman ikiye bölünmez. `nearest` kameranın yakın sınırını evde, bahçede ve duvar diplerinde 2,2 cm, açıkta 25 cm tutar. Evden 60 m uzaklaşınca içindeki eşyalar (`FAR`), 180 m uzaklaşınca bahçenin küçük eşyaları (`FARTHER`) çizilmez.

## Köpek

`npm run kopek` köpeği kullanıcının verdiği `assets/chihuahua/Dog-Chihuahua.glb` dosyasından üretir, dosya değişmez, betik SHA-256 değerini denetler. Çıktı evden ayrı bir dosyadır (`assets/Kopek.glb`, 2.021.340 bayt), çünkü `Dag-Evi-2.glb` sınırına yakındır. Evden sonra, arabalardan önce iner. Gelmezse oyun onsuz sürer.

- Omuz yüksekliği 24 cm, kulak ucuna 33 cm, burundan kuyruğa 52 cm. Verilen modelde renk ve doku yoktu: tüyünü, burnunu, gözlerini ve kulaklarını `scripts/kopek.mjs` içindeki `coat` ve `eye`, kullanıcının köpeğinin fotoğrafına göre köşe renklerine boyar. Renkler `COAT` kaydındadır.
- Verilen model tek parça ve kıpırdamaz bir heykeldi. `scripts/kopek-iskelet.mjs` deriyi `src/kopek-kemik.ts` içindeki 31 kemiğe bağlar, ağız içini, dili ve göz kapaklarını ekler. Hazır hareket yoktur: duruşları ve adımları `src/kopek-beden.ts` her karede hesaplar, yere basan pati kaymaz.
- Köşe renginin alfası o noktanın gövdenin kendisinden kurtulup ne kadar gök gördüğüdür. Işığı oyunda ondan hesaplanır: bahçede, evde ve sinemada ayrı (`LIGHT`, `src/kopek.ts`).
- Düğümler: `Köpek` (91.975 üçgen, 7 m'ye kadar), `Köpek uzaktan` (6.000 üçgen), `Köpek gölgesi`. 120 m'den sonra çizilmez. Görünürken ve uyanıkken resim sürekli yenilenir, uyurken saniyede yaklaşık 8 kez.
- Davranışı `src/kopek-akil.ts` içindedir. Yeri kulübenin yanıdır (`KENNEL`), orada yatar ve uyur. En az 20 saniyedir görmediği biri bahçe veya araç kapısının önüne yürüyerek gelince kapının içinde bekler (`PORCH`), bahçeye veya eve giren biri varsa ona koşar ve karşılar (`GREETING`). Sonra kısa bir süre komut bekler (7 saniye, yürüyüp gidenin yanında 12, ıslıktan sonra 20, ona bakılırken üç katı) ve yerine döner. Bahçeden hiç çıkmaz.
- Komutlar (`obey`): `takip` yanında gezdirir, duranın önüne gelip oynar, 26 saniye sonra yatar, 62 saniye sonra uyur. Evden 20 saniyeden uzun ayrılınca biter. `otur` ve `yat` denen yerde tutar, 52 saniye sonra yatar, 78 saniye sonra uyur. `pati` ve `göbek` bir kez yapılır, önceki komut sürer. `yuva` yerine gönderir. Islık (`call`) bahçe duvarının içinde her yerden duyulur, `takip` komutunu bozmaz.
- Komut çarkı ve ıslık `src/komut.ts` içindedir. Düğme köpeğe 7 m'den yakınken ona bakınca çıkar (`aimed`). Arada duvar varsa çıkmaz: bunu yürüyüş ağından kestirir, eşyanın arkasında kalan köpek görünür sayılır.
- Ev kapılarını patisiyle açar, arkasından kapatır. Bahçe ve araç kapısını, garaj kepengini, sıcak odayı, WC'yi ve banyoları açmaz, kapalıysa önünde oturup sızlanır. Açılan kapının, yürüyenin ve gelen arabanın önünden çekilir. Kimseyi durdurmaz: yürüyüş ağında yeri yoktur.
- Yolunu `src/kopek-yol.ts` yürüyüş ağında arar, uzun arama karelere bölünür. `tests/kopek.test.mjs` modeli, `tests/kopek-akil.test.mjs` davranışı, tarayıcıda `kopek` ve `kopek-komut` grupları ikisini ve komutları denetler.

## Arka bahçe, sauna, ateş çukuru ve kamelya

Arka duvar Y −1842'de taş duvardır, bank onun önündedir. Ağaçlar, çiçekli çalılar ve yol lambaları kaldırıldı. Taş yol X 511 çizgisinde düz biçimde banka kadar sürer. Y −1174'te aynı hizadan sola saunaya, sağa ateş çukuruna birer kol ayrılır. Saunanın arkasıyla sol duvar arasında yalnız bir kişinin geçeceği 86 cm vardır.

| Parça | Yer (cm) |
| --- | --- |
| Sauna | X −1464…−1044, Y −1690…−930, uzun yüzü +X yönünde, cepheye dik. Terası X −909'a kadar |
| Giriş kapısı | `kapi-sauna`, X −1051, menteşe Y −1109, Y −1199'a kadar |
| Dinlenme odası | Y −1345'e kadar. Bornozlar ve oturma yeri −X duvarında, duş (−1386, −1278), soba (−1104, −1022) |
| Soba | Ön duvarın içinde. Odun içeriden atılır, ateşi terastan da camın arkasında görünür |
| Sıcak oda | Y −1345…−1690, kapısı `kapi-sicak-oda`, menteşe X −1076. Üç basamak −X duvarında, su teknesi (−1219, −1660), sıcak taşlar (−1099, −1635) |
| Odunluk | Saunanın eve bakan ucunda, Y −930…−782, çatı altında, zemini −45 |
| Odun kırma yeri | Kütük (−1106, −712), sehpa (−1272, −714) |
| Sıcak havuz | Ortası (−670, −1518), yarıçapı 112, sıcak odanın önünde. Taş zemini X −909…−434, Y −1676…−1264. Üç yuvarlak basamağı eve bakar, çıkılır; kenardan suya geçilmez |
| Havuz sobası | (−512, −1518), kapağı +X yönünde. Yanında odunluğu (−514, −1603) |
| Ateş çukuru | Ortası (1590, −1174), taş terasının yarıçapı 300, zemini −45. Sauna yolunun hizasında, ağzı −X yönünde yola açık |
| Ateş başı oturma grubu | Üçer kişilik iki ahşap kanepe: dağ tarafında Y −1357, duvar tarafında X 1773. Eve bakan yanda iki koltuk, Y −988. Köşede çay sehpası, sağ önde (1780, −984) odunluk |
| Kamelya | Taş zemini X 1370…1891, Y −381…−19, mutfak kolu X 1100…1370, Y −212…−19, yüksekliği −31. Direkler X 1397 ve 1864, Y −362 ve −37 |
| Yemek köşesi | Masa X 1703…1803, Y −312…−98. Köşe bankının sırtı yol tarafında Y −46'da, bahçe duvarı yanında X 1857'de. Üç sandalye −X yanında, biri dağ ucunda |
| Mangal | X 1101…1240, Y −114…−42, evin köşesine yaslı, ağzı dağa bakar. Eski şömine kaldırıldı |
| Dış mutfak | Tezgâh X 1350…1590, Y −110…−48, lavabosu (1439, −79), üstünde raflı ahşap siper |
| Yan geçit | Mangalla tezgâh arasında 107 cm. Taş yol X 1295 çizgisinde evin yanından gider, Y 1238'de ön bahçe yoluna bağlanır |

Gövde `scripts/avlu-sauna.mjs`, içi `scripts/avlu-sauna-ic.mjs`, odunlar `scripts/avlu-sauna-odun.mjs`, ışığı `scripts/avlu-sauna-isik.mjs`, sıcak havuz `scripts/avlu-havuz.mjs` içindedir. Sauna kendi planında çizilir, `AWAY` kadar dağ yönüne, `ASIDE` kadar sol duvara kaydırılır. Havuzun yeri `TUB` kaydıdır, basamakları `src/nav-patches.ts` içindeki `stairs` ile yürünür. Yeri değişirse `src/nav-patches.ts`, `src/gates.ts` ve `src/world.ts` kayıtlarını da değiştir. Yeni düğümler: `Sauna`, `Sauna eşyaları`, `Sauna çevresi`, `Odun kırma yeri`, `Sıcak havuz`, `Sıcak havuz eşyaları`, `kapi-sauna`, `kapi-sicak-oda`.

Ateş çukuru `scripts/avlu-ates.mjs`, oturma grubu `scripts/avlu-ates-oturma.mjs` içindedir. Yeri `PIT` kaydıdır, iki yan yol da onun Y değerinden geçer. Yeri değişirse `src/nav-patches.ts` ve `src/world.ts` kayıtlarını da değiştir. Düğümleri: `Ateş çukuru`, `Ateş çukuru eşyaları`, `Ateş çukuru çevresi`.

Kamelya `scripts/avlu-cardak.mjs`, mutfak ve mangal `scripts/avlu-cardak-mutfak.mjs`, yemek köşesi `scripts/avlu-cardak-sofra.mjs` içindedir. Bu dosyalarda z taş zeminden sayılır. Yan yolun çizgileri `scripts/avlu.mjs` içindeki `SIDE` kaydıdır. Yer değişirse `src/nav-patches.ts` ve `src/world.ts` kayıtlarını da değiştir. Düğümleri: `Çardak`, `Çardak eşyaları`, `Çardak çevresi`.

## Garaj

| Parça | Yer (cm) |
| --- | --- |
| İç yüzler | X −697…−108, Y 175…938, zemin Z −44, tavan Z 284, kirişler Z 262–278 |
| Kepenk | X −660…−302, Y 931, açıklığın üstü Z 203. Kutusu Z 203–250, düğmesi (−276, 944) |
| Araba | BMW 218i (F44), 454,1 × 180 × 142, dingillerinin ortası (−482, 589), burnu yola bakar. Evin modelinde değildir, [Araba](#araba) bölümüne bak |
| Floresanlar | X −612, −352, −212 boyunca, Y 216–884, kirişlerin arasına gömülü |
| Atölye | Sağ tezgâh X −181…−108, Y 261–649. Arka tezgâh X −693…−183, Y 176–248. Tabure (−210, 454) |
| Yıkama köşesi | Sol duvar: süpürgeler Y 306–382, ray Y 400–740, kovalar Y 530–566, hortum Y 806, elektrik süpürgesi (−672, 844), yıkama makinesi (−672, 900) |
| Kış lastikleri, yangın tüpü | X −276…−134, Y 913–944 ve (−120, 842) |

Özgün garajdan zemin, basamaklar, tavan, kirişler ve kapı dikmeleri durur. Kalanı `scripts/avlu-garaj.mjs` ve yanındaki dosyalar kurar. Malzemeler ışıksızdır, floresan ışığı ve gölgeler `scripts/avlu-isik.mjs` içinde köşe renklerine işlenir. Yeni düğümler: `Garaj düzeni`, `garaj-kepenk`.

Kepenk ve araç kapısı, altında veya önünde araba varken de bekler. Arabanın tavanı için kepenk 160 cm'de durur.

## Araba

Yedi araba vardır, hepsinin kaydı `src/araclar.ts` içindedir:

| Araba | Dosya | Varsayılan yeri |
| --- | --- | --- |
| BMW 218i | `assets/F44.glb`, 6.880.140 bayt | Garaj, (−482, 589), burnu yola |
| Isuzu kamyonet | `assets/Isuzu.glb`, 10.779.600 bayt | Bahçenin dışındaki yol, (−70, 2190), burnu köye |
| Mitsubishi L200 | `assets/L200.glb`, 6.415.748 bayt | Aynı yolda onun arkasında, (600, 2220), burnu köye |
| Ford F-150 Raptor | `assets/Raptor.glb`, 9.286.048 bayt | Yok. Çağrılana kadar hiçbir yerde durmaz, çizilmez, çarpmaz, haritada görünmez |
| Ford Transit | `assets/Transit.glb`, 4.399.240 bayt | Yok, Raptor gibi yalnız çağrılınca gelir. Köyde duran beyaz Transit ayrı bir kayıttır |
| Fiat Egea | `assets/Egea.glb`, 5.220.952 bayt | Yok, Raptor gibi yalnız çağrılınca gelir |
| Toyota Hilux | `assets/Hilux.glb`, 9.843.708 bayt | Yok, Raptor gibi yalnız çağrılınca gelir |

Yol X 900'de biter, kamyonetler o uçta durur. Araç kapısının taşları (X −300'e kadar) ve bahçe kapısının yolu (X 204–338) boş kalır. Ayarlardaki `Yerlerine götür` üçünü de buraya döndürür, Raptor'u, Transit'i, Egea'yı ve Hilux'u ortadan kaldırır. `src/araba.ts` içinde `here` modelin geldiğini, `stands` arabanın bir yerde durduğunu söyler.

### BMW

BMW kullanıcının verdiği 2021 BMW 218i Gran Coupé modelidir ve evden ayrı bir dosyadır: `assets/F44.glb`, 6.880.140 bayt. `npm run araba` onu `assets/218i/BMW-218i.skp` dosyasından (SketchUp) üretir, dosyayı `scripts/araba-skp.mjs` okur. Bu dosya değişmez, betik SHA-256 değerini denetler. Yüzeyler, yönler, renkler ve resimler olduğu gibi kalır, iki fark vardır: beyaz boya mavidir ve dingil aralığı gerçeğindeki 267 cm olsun diye araba yüzde 1,6 küçülür. Kapılar, tekerlekler, frenler ve direksiyon verilen modelde ayrı parçadır. Betik onları kendi düğümlerine ayırır, kapıların mavi kenarlarını ekler, açık kapının önünde kalan siyah arka sacı kapılara böler ve uzak görünümü sadeleştirir. Kapılar kapalıyken araba verilen modelle aynı görünür, `tests/araba.test.mjs` noktaları, alanları, renkleri ve resimleri karşılaştırır. Göstergeler ve orta ekran `Cockpit` malzemesidir, oyunda `src/araba-ekran.ts` çizer. Sürüş ve ses M235i'nin değerlerinde kaldı.

- Modelde birim metredir: +Y yukarı, +Z burun, +X sürücünün solu. Kök `F44` dingillerin ortasında, yerdedir. Düğümler: `Coachwork`, `Steer_FL/FR`, `Wheel_*`, `Caliper_*`, `Steering_Wheel`, `Door_FL/FR/RL/RR` ve uzaktaki sade araba `Far`.
- `src/araba.ts` çizimsizdir: yer `x`, `y`, `z` plan santimetresi, `yaw` `Walk` ile aynı yönde radyan, hızlar m/s. `at(side, ahead)` arabadan plana, `into(x, y)` plandan arabaya çevirir. Çarpışma `outline` noktalarıyla `Walk` ağına, köyün engellerine ve kapılara bakar. Zemin `GRIP` kaydındadır: fayans, beton, taş, toprak, çayır, çay.
- Varsayılan yer `home` kaydıdır. BMW'nin altındaki zemin `src/nav-patches.ts` içinde `Garajın ortası` adıyla açıktır, ziyaretçiyi `Car.stops` durdurur.
- Ev ışıksız, araba ışıklıdır: `src/araba-model.ts` garajın ve gökyüzünün birer yansımasını bir kez çeker, araba kepenkten geçerken birinden öbürüne döner. Garajın iç yüzleri veya floresanlar değişirse oradaki `ROOM`, `LINES`, `RUN` ve `BEAM` de değişir.

Kepenk `src/gates.ts` içindeki `Shutter` ile 238 cm yükselir. 188 cm'yi geçince altından yürünür, altında biri varken bu boyda bekler. Z 206'nın üstünde kalan bölümünü `src/scene.ts` çizmez, çünkü kutunun içine sarılır.

### Kamyonetler

`npm run kamyonet` Isuzu'yu kullanıcının verdiği `assets/isuzu/Isuzu.glb` dosyasından, `npm run l200` L200'ü `assets/l200-2019/L200.glb` dosyasından üretir. İkisi değişmez, betikler SHA-256 değerlerini denetler. Düğüm adları ve birimler BMW ile aynıdır. Yakın, orta ve uzak görünüm `Full`, `Mid`, `Far` düğümleridir. Dosyalar `EXT_meshopt_compression` ile sıkıştırılmıştır, çözücü Three.js paketindedir. Isuzu iki kapılı, arkadan çekişli ve düz viteslidir, L200 dört kapılı, dört çekişli ve otomatiktir. `tests/kamyonet.test.mjs` ve `tests/l200.test.mjs` modelleri, `tests/arabalar.test.mjs` yerlerini, sürüşlerini ve seslerini denetler.

L200 2019 kasasıdır. Dosya inç ölçüsündedir ve ölçü olduğu gibidir: boy 5,35 m, aynalarla en 2,19 m, dingil aralığı 3,01 m. Parçalar dosyada yalnız malzemesine göre adlandırılmıştır, betik kapıları, tekerlekleri, frenleri ve direksiyonu yerlerinden tanır. Dosyadaki üçgenlerin dörtte biri kendi yüzey yönüne ters sarılıydı ve benek gibi görünüyordu, betik onları çevirir. Boya dosyadaki gibi siyahtır, rengi olmayan iç döşeme ve plastiklerin renkleri `SURFACES` kaydındadır. Gövdeye hiçbir şey eklenmedi. Yolda Isuzu'nun arkasından tek manevrada çıkabilsin diye onun hizasından 30 cm çayıra yakın durur.

Verilen kabin boş bir pano, sade bir direksiyon ve düz koltuklardan oluşuyordu. `scripts/l200-*.mjs` onu gerçek arabanın fotoğraflarına göre döşer:

- Orta konsol: gümüş çerçeve, hava kanalları, dokunmatik ekran, klima, düğme sırası, vites kapısı, dört çeker düğmesi, bardaklık, kolçak ve arka hava kanalı. Panonun iki ucundaki kanallar ile konsolun altı için verilen pano oradan kesilir (`hollow`).
- Direksiyonda üç elmas, tuşlar, vites kulakçıkları, sinyal ve silecek kolları. Kapılarda döşeme, kolçak, cam düğmeleri, kol, hoparlör ve cep. Koltuklarda süet orta, dikişler, kemerler ve ayar kolları. Yerde pedallar, paspaslar ve eşikler, tavanda siperlikler, lambalar ve tutamaklar.
- `Shifter` ve `Handbrake` ayrı düğümdür: `src/araba-model.ts` kolu P, R ve D arasında, el frenini `car.parked` ile oynatır.
- `Gauges` malzemesi tek canlı resimdir (`PANEL`): göstergeler, ekran ve klima. `src/l200-ekran.ts` çizer, ekranda BMW'deki köy haritası vardır. `Labels` düğmelerin yazılarıdır (`src/l200-yazi.ts`), bir kez çizilir.
- Döşeme yalnız `Full` içindedir. `Mid` ve `Far` verilen kabinle kalır, uzaktan görünmeyen parça çizilmez.

### Raptor

`npm run raptor` kullanıcının verdiği `assets/raptor/Raptor.glb` dosyasından üretir, dosya değişmez, betik SHA-256 değerini denetler. Ölçü olduğu gibidir: boy 6,12 m, aynalarla en 2,46 m, dingil aralığı 3,75 m. Çıkarılanlar: kasadaki iki yedek tekerlek ile kayışları, açılmayan kaputun altındaki motor ve dosyanın kendisinin gizlediği polis lambaları. Dosya boyanın ve plastiklerin rengini taşımıyordu, renkler `scripts/raptor.mjs` içindeki `SURFACES` kaydındadır, boya beyazdır. Dört kapılı, dört çekişli, on vitesli otomatiktir, motoru altı silindirlidir. Düğümler kamyonetlerinkiyle aynıdır. `tests/raptor.test.mjs` modeli denetler.

### Transit

`npm run transit` kullanıcının verdiği `assets/transit/Transit.glb` dosyasından üretir, dosya değişmez, betik SHA-256 değerini denetler. Ölçü olduğu gibidir: L2H2 kasa, boy 5,54 m, aynalarla en 2,50 m, yükseklik 2,54 m, dingil aralığı 3,32 m. Verilen araç arkası sac bir panelvandır, oyundaki camlıdır:

- `scripts/transit-cam.mjs` sacın pencere yeri için basılmış altı alanını dış sac, iskelet ve iç kaplama boyunca keser: solda iki, sürgülü kapıda bir, sağ arkada bir, bagaj kapılarında iki pencere. Her birine siyah kenarlı cam, duvar kalınlığı ve iç çerçeve ekler.
- `scripts/transit-ic.mjs` sürücünün arkasındaki bölmenin yerine ön koltukların eşi iki sıra daha, ayakları, tavan kaplaması ve lambalarını koyar: dokuz koltuk. Gösterge ile orta ekran `Gauges` malzemesidir, `src/kamyonet-ekran.ts` çizer. Ekranda BMW'deki köy haritası vardır.
- Beş kapısı açılır. `Door_RR` sürgülüdür (`way: 'ray'`): `src/araba.ts` içindeki `slid` onu önce 17 cm dışarı, sonra 125 cm geriye götürür, içinden orta sıraya oturulur. `Door_TL` ve `Door_TR` bagaj kapılarıdır (`way: 'arka'`): yalnız arkadan açılırlar, koltukları yoktur, arkada yer yoksa düğme bunu söyler.
- Aynı model kaba inşaatın ayrımında (−29890, −28490) beyaz boyayla hep durur. Çağrılan Transit'ten bağımsızdır: `Ride.cars` içinde yoktur, çağrılmaz, açılmaz, binilmez, haritada görünmez. Yeri ve boyası `src/vadi.ts` içindeki `transit` eşyasıdır, `src/araba.ts` içindeki `parked` yere oturtur, `src/araba-model.ts` çağrılanla aynı geometriden çizer. Ek indirme yoktur, öbür arabalar gibi evden sonra gelir.
- Kepenkten (238 cm) yüksektir, garaja girmez, önünde durur. Garajın önüne çağrılınca bagaj kapıları yaklaşık 54 derece açılabilir.

Dört çekişli, altı vitesli ve turbo dizeldir. `tests/transit.test.mjs` modeli, pencereleri ve kapıları denetler.

### Egea

`npm run egea` kullanıcının verdiği `assets/egea/Egea.glb` dosyasından üretir, dosya değişmez, betik SHA-256 değerini denetler. 2020 kasası sedandır. Verilen model gerçeğinden yaklaşık yüzde 7,8 büyüktü, betik onu dingil aralığı 2,638 m olacak biçimde küçültür: boy 4,55 m, yükseklik 1,48 m. Lastikler gerçek 205/55 R16 çapındadır.

- `scripts/egea.mjs` parçaları malzemesi ve yeriyle tanır, yabancı motoru, dingilleri ve resim düzlemlerini çıkarır, dört kapıyı, tekerlekleri ve direksiyonu kendi dönüş yerine koyar. Boya, cam, jant ve stop parçaları sadeleştirilmez, yoksa yansımaları kırılır.
- `scripts/egea-ic.mjs` verilen ön konsolu saca sığdırır, arka kapı kartlarını, direkleri, kemerleri, tavanı ve pandizotu kurar. Gösterge, radyo ve klima `Gauges` malzemesidir, `src/kamyonet-ekran.ts` çizer. Radyoda cihazın saati yazar.
- `scripts/egea-dis.mjs` frenleri, farların LED modüllerini, 53 AK 130 plakasını ve arkadaki EGEA yazısını çizer.

Önden çekişli, altı vitesli ve turbo dizeldir (1.6 Multijet, 130 beygir). `tests/egea.test.mjs` modeli denetler.

### Hilux

`npm run hilux` kullanıcının verdiği `assets/hilux/Hilux.glb` dosyasından üretir, dosya değişmez, betik SHA-256 değerini denetler. 2021 Hilux Revo'dur. Verilen model gerçeğinden yüzde 3 küçüktü, betik onu dingil aralığı 3,085 m olacak biçimde büyütür: boy 5,34 m, aynalarla en 2,07 m, tavan 1,79 m, antenle 1,89 m. Boya koyu gridir.

- Verilen araba Tayland'dandır, direksiyonu sağdadır. `scripts/hilux-ic.mjs` bütün kabini aynalayıp sola alır. Direksiyon, göstergeler ve pedallar aynalanmadan taşınır. Yazılar ve simgeler yerlerinde geri çevrilir, yalnız ters okunanlar. Kabin zaten ayrıntılıdır, yeniden çizilmedi.
- `Needle_Rpm` ve `Needle_Speed` modelin kendi ibreleridir, `src/araba-model.ts` döndürür. `Shifter` ve `Handbrake` kollarıdır, `Shifter_Boot` ve `Handbrake_Boot` derileri onlarla eğilir. `Sign_Park` el freni çekiliyken, `Sign_Lights` farlar yanarken görünür.
- Haritalı ekran, göstergelerin arasındaki küçük ekran, klima ve saat `Gauges` malzemesidir, `src/hilux-ekran.ts` çizer. Yerleri aynı dosyadaki `PANEL` kaydındadır, model de oradan okur: değişince `npm run hilux`.
- `scripts/hilux-dis.mjs` 53 HL 240 plakalarını çizer, `scripts/hilux-doku.mjs` resimleri küçültür.

Dört çekişli, altı vitesli ve turbo dizeldir (2.4 D-4D, 150 beygir). `tests/hilux.test.mjs` modeli denetler.

### Çağırma ve haritalar

- G araba çağırma menüsünü açar, seçilen arabanın yerini `src/cagir.ts` bulur. Ev ve bahçe için yer garajın önüdür (X −680…−300, Y 1190…1480, burnu yola): arabanın çıkabildiği tek bahçe parçası orasıdır, arka bahçeye araba geçemez. Oraya tek araba sığar. Raptor orada kuyruğu kepengin, burnu içeri açılan araç kapısının dibinde, (−496, 1268)'de durur: birkaç santim öne veya arkaya kayarsa biri ona takılır. Doluysa çağrılan kamyonet yoldaki kendi yerine, o da doluysa araba kapının köy tarafındaki yola (X −1000'den öteye) veya yolun öbür ucuna (X 720…1250) gelir, son üçü (−1750, 2215), (−2440, 2215) ve (−3130, 2215)'e. Hiçbir araba öbürünün sürücü kapısını kapatmaz. Köyde 30 m içindeki yolun sağ yarısı, yoksa 16 m içindeki açık düzlük, o da yoksa en yakın yol seçilir. Ağaçların arasına konmaz. Eğim 0,38'i aşmaz, çünkü park eden araba 0,45'ten dik çayırda kayar.
- `src/harita.ts` iki haritayı aynı plandan çizer. Sol alttakinde bakılan yön, büyüğünde plandaki −Y (dağlar) yukarıdadır. K işareti kuzeydir, yaw −100°. Bahçedeki yapıların dikdörtgenleri `OURS` ve `ROUND` kayıtlarındadır. Evin bahçesinde bir yapının yeri değişirse onları da değiştir. Büyük harita M menüsünde önizleme olarak durur, basınca tam ekran açılır.
- `src/ucus.ts` köye havadan bakışları plan santimetresiyle tutar. İlk ekranın kamerası İnce'nin karşısındaki yamaçta, kullanıcının haritada işaretlediği yerdedir (merkez (5000, −59500), yarıçap yaklaşık 120 m): (−3500, −48700) ile (−7500, −59500) arasında 160 saniyede gidip gelir, Z −800'dedir, oranın zemini yaklaşık Z −11000'dir. Solda İnce evleri, sağda köyün kalanı, cami ve deniz görünür.

## Hareket ızgarası

- Sıra `[kat][satır][sütun]`. `walk.bin` üç katman × 600 × 720 adet little-endian Int16, toplam 2.592.000 bayt. `patch()` ağı bellekte geniş eve göre 980 satır × 895 sütuna yayar: ilk sütun X −1600, ilk satır Y −1900, son satır Y 2016. Aşağıdaki ofset ve sütun hesabı eski plandaki dosya içindir, bellekte kat adımı 877.100'dür. −2000 girilemeyen alanı gösterir.
- Dosyada sütun `round((x + 1000) / 4)`, satır `round((y + 800) / 4)`. Ofset `kat * 432000 + satır * 720 + sütun`. Yükseklik santimetre olarak saklanır. En yakın izinli yüksekliğin farkı 22,5 cm'den küçük olmalıdır. Her alt adım en çok 1,7 cm.
- Kapı geçitleri: girişte X 236–308, Y 912–980. Vestiyerin cam kapısında X 248–292, Y 592–648. Terasta X 452–576, Y −132…−64. Garajda X −120…−60, Y 728–784. WC'de X 860–912, Y 748–792. Üst katta çocuk odasında X 156–213, ebeveyn odasında X 308–357, ikisi de Y 361–420. Giyinme odasında X 768–822, Y 278–335, ebeveyn banyosunda X 768–822, Y 610–667, ortak banyoda X 128–181, Y 586–645. Çatıda çalışma odasında X 308–368, sinema odasında X 576–636, ikisi de Y 453–507. Yerel boşluklar görsel GLB değiştirilmeden kapatıldı.
- Giriş katından çıkan merdivenin ilk kolu X ≈ 503 ve Y 615→886. Sahanlıkta X ≈ 611'e dön. Y 886→555 ile üst kata geç. Üst kattan çatıya aynı düzende ikinci merdiven eski yerinde durur, kolları X ≈ 288 ve X ≈ 396. `Walk` iki merdivende de yürüyüşü yavaşlatır, merdiven taşınırsa oradaki bölge de taşınmalıdır. Ana katlar arası yükseklik 306 cm, ara sahanlık 153 cm, tek basamak yaklaşık 17 cm.
- Ham yüzey katmanları statik geometri üzerinde düşey ve yatay ışınlarla çıkarıldı. Eşik, korkuluk, geçiş payı ve erişilebilirlik kontrolleri uygulanan sonuç bu pakete eklendi. Ağın yeniden üretilmesi gerekmez. Oturum sırasında kullanıcıyı katman indeksine sabitleme. Sahanlıklarda yükseklik sürekliliğini koru.
- Yerel zemin düzeltmeleri `src/nav-patches.ts` içindedir ve yükleme sırasında bellekteki ağa eklenir. `walk.bin` değişmez. `ground` giriş katının döşemesini ve kapı geçitlerini, `furniture` buradaki, üst kattaki ve çatıdaki eşyaları, `rebuilt` duvarları değişen üst kat odalarında ve bütün çatı katında silinen eski zemini, `patches` öteki yeni yürünür alanları (merdiven altı, uzayan ön ve arka bahçe, eski çit, odunluk ve ağaç yerleri, sauna; `over` eski zeminin üstüne yeni döşeme yazar), `blocks` yeni engelleri, `stairs` sıcak havuzun basamaklarını tutar. Duvarın altı hiç açılmaz.
- Genişliği ve engelleri ancak küçük testlerle değiştir. Görsel kayıtla hareket kısıtı farklı şeylerdir. Modeli veya ufku düzeltme amacıyla sahne dışına taşıma.

## Dosya akışı

`assets` → `scripts/assets.mjs` → `public/world` → Vite → `dist/world`.

Kaynaklar proje kökünde kalır. Gzip içeriği hash içeren .bin adlarıyla sunulur. Uygulama gerekiyorsa sıkıştırmayı dosya inerken bir kez açar, boyutu ve Web Crypto erişilebiliyorsa SHA-256 değerini denetler. Model `GLTFLoader.parseAsync` ile yüklenir. Bu bir dosya aktarım optimizasyonudur. Kaynak geometri azaltılmaz. Üretim kontrolü iki paketi yeniden açar ve ham dosyalarla bayt bayt karşılaştırır.
