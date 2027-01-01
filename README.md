# Dağ Evi / Three.js

Rize Pazar'ın Aktaş köyünde bir tepede duran üç katlı evde ve köyün yollarında serbest birinci şahıs gezinti için çalışan başlangıç kodu ve Claude Code geliştirme planı. Özgün GLB'den üretilen model yüklenir, yürüyüş zemini ayrı tutulur. Başlamak için [BASLA.md](BASLA.md) dosyasını oku.

| Konu | Seçim |
| --- | --- |
| Çalışma ortamı | Node.js 24.x, npm, Vite 7, TypeScript 5 |
| Görüntü | Three.js r180, WebGL 2, GLTFLoader |
| Kontrol | Serbest oyuncu kamerası, klavye, fare kilidi veya sürükleme, dokunmatik çubuk |
| Sahne | `Dag-Evi-2.glb`, 240 düğüm, 3.614.557 üçgen, 44 malzeme, 39 gömülü resim ve ayrı dağ ufku |
| Uygulama verisi | Oturum belleği. Veritabanı, kullanıcı girişi ve API yok |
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
| M, Esc | Konum seç, duraklat |
| E veya ekrandaki düğme | Yakındaki bahçe ya da araç kapısını aç, kapat |
| Telefon | Solda hareket çubuğu, sağda sürükleme, koşma düğmesi |

`npm test` içindeki hareket ve model testleri GPU gerektirmez. `npm run model` özgün GLB'den yayındaki modeli üretir. `npm run assets:check` ham dosyaları denetler. `npm run assets:pack` dosyaları kayıpsız paketler. `npm run build` model paketini açıp kaynakla tekrar karşılaştırır. `npm run ozet` bütün `check` adımlarını koşar ve kısa sonuç yazar. `npm run tarayici` son derlemeyi kurulu Chrome'da dener, `npm run tarayici -- dokunma --foto` gibi tek grup da seçilebilir. `npm run phase` durum listesini yazdırır. `npm run phase -- 03` yalnız faz metnini gösterir. Fazı Claude Code içinde `/faz 03` uygular.

## Sıra

| Komut | İş |
| --- | --- |
| `/faz 00` | [Kurulum ve ilk doğrulama](phases/00-baslangic.md) |
| `/faz 01` | [Sahne eşleşmesi](phases/01-sahne.md) |
| `/faz 02` | [Kamera ve kontroller](phases/02-kamera.md) |
| `/faz 03` | [Çarpışma ve kat geçişleri](phases/03-hareket.md) |
| `/faz 04` | [Konum menüsü ve arayüz](phases/04-gezinti.md) |
| `/faz 05` | [Mobil cihazlar](phases/05-dokunmatik.md) |
| `/faz 06` | [İsteğe bağlı fotoğraf avı](phases/06-fotograf.md) |
| `/faz 07` | [Performans](phases/07-performans.md) |
| `/faz 08` | [Kabul testleri](phases/08-kabul.md) |
| `/faz 09` | [Vercel önizleme](phases/09-vercel-preview.md) |
| `/faz 10` | [Canlı yayın ve geri dönüş](phases/10-vercel-production.md) |

## Dosyalar

- [Haritanın koordinatları ve bütünlük kuralları](docs/HARITA.md)
- [Gerçek cihaz test tablosu](docs/KABUL.md)
- [Vercel hazırlığı](docs/VERCEL.md)
- [Mevcut tasarımların kat planları ve 24 görsel](referanslar/Dag-Evi-Kat-Planlari.pdf)
- [Durum takibi](phases/state.json) ve [rapor şablonu](reports/SABLON.md)
- [Resmî teknik kaynaklar](docs/KAYNAKLAR.md)

## Sınırlar

Model dosyası önceki turdaki 3B kaynakla birebir aynıdır. PDF'deki ölçeksiz tasarımlarla bazı ayrıntılar farklıdır. Gerçek zamanlı görüntüde ışık ve renk modele işlenmiştir. Videodaki ışın izlemeli ayna ve yansımalar aynı biçimde hesaplanmaz. Mobilyalar statiktir. Yürüyüş 4 cm örnekli zemin ağı kullanır. Kapılar hareketli değildir. Fotoğraf avı istenirse 06'da geliştirilecektir.

Güncel doğrulama durumu ve açık kalan cihaz testleri [phases/state.json](phases/state.json) ile `reports/` altındadır. `npm run phase` kısa listeyi yazar.

Kaynakları özel depoda tutmak uygundur. Yayımlanan sayfaya erişebilenler evin 3B verisini de indirebilir. Projede uygulamaya gömülü parola veya sunucu tarafı yetkilendirme yoktur.
