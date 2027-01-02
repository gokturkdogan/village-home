# Geliştirme notları

Rize Pazar'ın Aktaş köyünde bir tepede duran üç katlı evde ve köyün yollarında serbest birinci şahıs gezinti için çalışan başlangıç kodu ve Claude Code geliştirme planı. Özgün GLB'den üretilen model yüklenir, yürüyüş zemini ayrı tutulur. Başlamak için [BASLA.md](../BASLA.md) dosyasını oku.

| Konu | Seçim |
| --- | --- |
| Çalışma ortamı | Node.js 24.x, npm, Vite 7, TypeScript 5 |
| Görüntü | Three.js r180, WebGL 2, GLTFLoader |
| Kontrol | Serbest oyuncu kamerası, klavye, fare kilidi veya sürükleme, dokunmatik çubuk |
| Sahne | `Dag-Evi-2.glb`, 255 düğüm, 3.770.188 üçgen, 45 malzeme, 40 gömülü resim, ayrı dağ ufku ve sürülebilir yedi araba (`F44.glb`, `Isuzu.glb`, `L200.glb`, `Raptor.glb`, `Transit.glb`, `Egea.glb`, `Hilux.glb`) ve eve geleni karşılayan, söz dinleyen köpek (`Kopek.glb`) |
| Uygulama verisi | Oturum belleği. Yalnız çalışma odasındaki bilgisayarda kaydedilen notlar ve resimler tarayıcının kendi deposunda (`localStorage`) kalır, hiçbir yere gönderilmez. Veritabanı, kullanıcı girişi ve API yok |
| Yayın | Vercel statik `dist` çıktısı. Bu paket herhangi bir hesaba bağlı değildir |

## Çalıştırma ve doğrulama

```sh
npm ci
npm run check
npm run dev
```

Üretim çıktısını denemek için `npm run build` ve `npm run preview` kullan. Hata ayıklamada yerel adresin sonuna `?stats=1` ekleyebilirsin. Bu mod kare sayısını ölçmek için oyunda sürekli çizim yapar. WebGL 2 açılmadığında uygulama açıklama ve yeniden deneme seçeneği sunar.

| Girdi | İşlev |
| --- | --- |
| W A S D | Yürü ve yana geç |
| Fare, sürükleme veya klavye okları | Etrafa bak |
| Shift, C | Koş, basılı tutarak eğil |
| M | Tam ekran menü: Harita, Işınlan (Ev, İnce mevkii), Kontroller, Ayarlar. Q ve E sayfa değiştirir, M yeniden basınca gezinti sürer |
| Menüde haritaya tıkla veya Enter | Tam ekran harita: yerini ve arabaları gösterir. Sürüklenir, tekerlekle veya iki parmakla yakınlaştırılır, bir noktaya basınca oraya ışınlanırsın. Esc menüye döner, M gezintiyi sürdürür |
| Esc | Oyunda yalnız fareyi serbest bırakır, sahneye tıklayınca fare yeniden kilitlenir. Tam ekran haritadan, ilk ekranın sayfalarından ve araba çağırma menüsünden geri döner |
| G veya ekrandaki düğme | Araba çağırma menüsü: BMW 218i, Isuzu kamyonet, Mitsubishi L200, Ford F-150 Raptor, Ford Transit, Fiat Egea veya Toyota Hilux. Dokun, tıkla ya da 1, 2, 3, 4, 5, 6, 7'ye bas, seçtiğin araba gelir. Raptor, Transit, Egea ve Hilux yalnız çağırınca vardır |
| E veya ekrandaki düğme | Yakındaki kapıyı, kepengi veya arabanın kapısını aç, kapat |
| F veya ekrandaki düğme | Baktığın kapıdan arabaya bin, dururken in |
| Üst kattaki bilgisayarda E, F, Esc | Çalışma odasında masaya bakıp E ile başına geç, E ile aç, E veya tıklamayla ekrana yaklaş. Ekrandayken fare ve tuşlar bilgisayarındır, Esc çıkarır, F kaldırır. Kasaya bakınca E onu kapatır. Telefonda ekrana dokun, çıkmak için soldaki düğme |
| Köpeğe bakarken E'yi basılı tut | Komut çarkı: Beni takip et, Otur, Yat, Yerine git, Göbeğini aç, Pati ver. Fareyle veya oklarla seç, E'yi bırakınca söylenir, ortada bırakınca vazgeçilir. Kısa E kapıyı açar. Telefonda düğmeye dokun, sonra komuta |
| H veya ekrandaki pati düğmesi | Islık çalar, köpek evin ve bahçenin neresinde olursan ol yanına gelir |
| Arabada W S A D veya oklar | Gaz, fren ve geri, direksiyon |
| Arabada Boşluk, V, L | El freni, iç ve dış kamera, farlar |
| İlk ekranda veya menüde Ayarlar, Ses | Doğa, ev ve araba seslerini kıs veya kapat. Ses ilk basışta başlar, menüde susar |
| Sol alttaki harita | Baktığın yön yukarıdadır. Köyün yollarını ve evlerini, arabaları ve uzaktayken evin yönünü gösterir |
| Telefon | Solda hareket çubuğu, üstünde harita, araba ve köpek çağırma düğmeleri, sağda sürükleme, koşma düğmesi. Arabada solda direksiyon, sağda gaz ve fren |

`npm test` içindeki hareket ve model testleri GPU gerektirmez. `npm run model` özgün GLB'den yayındaki modeli, `npm run araba` verilen BMW 218i modelinden (SketchUp), `npm run kamyonet` verilen Isuzu modelinden, `npm run l200` verilen Mitsubishi L200 modelinden, `npm run raptor` verilen Raptor modelinden, `npm run transit` verilen Transit modelinden, `npm run egea` verilen Egea modelinden, `npm run hilux` verilen Hilux modelinden sürülebilir arabaları, `npm run kopek` verilen şivava modelinden kulübenin yanındaki köpeği üretir. `npm run assets:check` ham dosyaları denetler. `npm run assets:pack` dosyaları kayıpsız paketler. `npm run build` model paketini açıp kaynakla tekrar karşılaştırır. `npm run ozet` bütün `check` adımlarını koşar ve kısa sonuç yazar. `npm run tarayici` son derlemeyi kurulu Chrome'da dener, `npm run tarayici -- dokunma --foto` gibi tek grup da seçilebilir. `npm run phase` durum listesini yazdırır. `npm run phase -- 03` yalnız faz metnini gösterir. Fazı Claude Code içinde `/faz 03` uygular.

## Sıra

| Komut | İş |
| --- | --- |
| `/faz 00` | [Kurulum ve ilk doğrulama](../phases/00-baslangic.md) |
| `/faz 01` | [Sahne eşleşmesi](../phases/01-sahne.md) |
| `/faz 02` | [Kamera ve kontroller](../phases/02-kamera.md) |
| `/faz 03` | [Çarpışma ve kat geçişleri](../phases/03-hareket.md) |
| `/faz 04` | [Konum menüsü ve arayüz](../phases/04-gezinti.md) |
| `/faz 05` | [Mobil cihazlar](../phases/05-dokunmatik.md) |
| `/faz 06` | [İsteğe bağlı fotoğraf avı](../phases/06-fotograf.md) |
| `/faz 07` | [Performans](../phases/07-performans.md) |
| `/faz 08` | [Kabul testleri](../phases/08-kabul.md) |
| `/faz 09` | [Vercel önizleme](../phases/09-vercel-preview.md) |
| `/faz 10` | [Canlı yayın ve geri dönüş](../phases/10-vercel-production.md) |

## Dosyalar

- [Haritanın koordinatları ve bütünlük kuralları](HARITA.md)
- [Gerçek cihaz test tablosu](KABUL.md)
- [Vercel hazırlığı](VERCEL.md)
- [Mevcut tasarımların kat planları ve 24 görsel](../referanslar/Dag-Evi-Kat-Planlari.pdf)
- [Durum takibi](../phases/state.json) ve [rapor şablonu](../reports/SABLON.md)
- [Resmî teknik kaynaklar](KAYNAKLAR.md)

## Sınırlar

Model dosyası önceki turdaki 3B kaynakla birebir aynıdır. PDF'deki ölçeksiz tasarımlarla bazı ayrıntılar farklıdır. Gerçek zamanlı görüntüde ışık ve renk modele işlenmiştir. Videodaki ışın izlemeli ayna ve yansımalar aynı biçimde hesaplanmaz. Mobilyalar statiktir. Yürüyüş 4 cm örnekli zemin ağı kullanır. Fotoğraf avı istenirse 06'da geliştirilecektir.

Güncel doğrulama durumu ve açık kalan cihaz testleri [phases/state.json](../phases/state.json) ile `reports/` altındadır. `npm run phase` kısa listeyi yazar.

Kaynakları özel depoda tutmak uygundur. Yayımlanan sayfaya erişebilenler evin 3B verisini de indirebilir. Projede uygulamaya gömülü parola veya sunucu tarafı yetkilendirme yoktur.
