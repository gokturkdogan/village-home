---
name: tarayici
description: "Dağ Evi'ni gerçek Chrome'da denetler, ekran görüntüsü alır, ölçer. Arayüz, girdi, hareket veya yükleme kodu değişince ve görsel ya da FPS kanıtı gerekince kullan."
---

Derleme güncel olmalı: `npm run ozet && npm run tarayici -- [grup…] [--foto]`. Sunucuyu ve başsız Chrome'u kendi açar, kendi kapatır. Hepsi yaklaşık bir dakika. Grup adının başı yeter (`tur`).

| Grup | Kapsam |
| --- | --- |
| `acilis` | Yükleme ekranı, ilk ekranın düğmeleri ve üç sayfası (ayarlar, hakkında, kaynaklar), köyün üstündeki uçuş: yeri, kadrajı, kare süresi, az hareket isteği, oyuna geçiş |
| `menu` | M menüsü: dört sayfa, ışınlanma, ayarların bölümleri, haritayı tam ekran açma, çıkış yolları |
| `klavye` | Tab ve ok sırası, Enter, M, Q ve E, odak |
| `masaustu` | Fare kilidi, dört çıkış yolu, Esc'in yalnız fareyi bırakması, kilit reddi |
| `dokunma` | Üç parmak, iptal, ekran dönmesi, uygulama değişimi, yakınlaşma |
| `hibrit` | Fare kilitliyken dokunma |
| `kapi-*` | Evin on iki kapısı (`kapi-ev-dis`, `kapi-ev-ic`, `kapi-ust-hol`, `kapi-ust-ebeveyn`, `kapi-cati`), bahçe ve araç kapısı, garaj kepengi, saunanın iki kapısı, çamaşır bölümünün dört kapağı (`kapi-dolap`): kapalıyken durdurma, E ile açma, geçme, kapanma, telefonda düğme |
| `surus-*` | Arabaya yürüme, kapısı, binme, kepenk ve araç kapısından çıkış, dış kamera, far, durma, inme, yanına gitme ve yerlerine götürme. `surus-klavye` BMW'yi tuşlarla ve kare süresiyle, `surus-telefon` iki parmakla, `surus-kamyonet` Isuzu ve L200'ü yoldaki yerlerinden, `surus-raptor` çağrılan Raptor'u garajın önünden, `surus-transit` Transit'i yolda sürer: sürgülü kapısı, bagaj kapıları ve orta sırası, `surus-egea` Egea'yı aynı yolda: dört kapısı, göstergeleri, lambaları ve arka koltuğu, `surus-hilux` Hilux'u aynı yolda: bunlarla ibreleri, vites kolu ve el freni |
| `cagir`, `cagir-ekran` | Araba çağırma menüsü: G, 1'den 7'ye rakamlar, fare, parmak, dört çıkış yolu, yedi arabanın köyde yan yana gelişi, yerlerine dönüşü, inmeyen arabanın kartı · kartların beş ekrana sığması |
| `bilgisayar-*` | Çalışma odasındaki bilgisayar: başına geçme, açma, ekrana eğilme, çift tıklama, yazma ve kaydetme, pencere taşıma, menüden dönüş, Esc, kasadan kapatma, fanların durması ve çizimin bitmesi, kalkma, ışınlanma. `bilgisayar-telefon` aynıları parmakla, yan ve dik |
| `harita-*` | `harita-kose` sol alttaki harita ve çağrılan arabanın haritadaki yeri, `harita-buyuk` tam ekran harita: sürükleme, yakınlaştırma ve ışınlanma, `harita-telefon` aynıları dokunarak |
| `ses` | Hoparlöre giden ses: basmadan önce sessizlik, bahçe ve oda seviyesi, adımlar, bilgisayarın fanları, motorun devri ve vitesi izlemesi, menüde ve sıfırda susma, kayıtlar gelmeyince gezintinin sürmesi. Kulakla dinleme yerine geçmez |
| `yerlesim-*` | 10 ekranda (Dynamic Island dahil) taşma, çakışma, güvenli alan, yazı ve dokunma boyu |
| `kopek` | Kulübesinden salona koşması, karşılaması, havlaması, kapalı kapılardan sinemaya gelişi, uyurken seyrek çizim, ayrılınca yerine dönmesi, telefon |
| `kopek-komut` | Komut çarkı: bakınca çıkan düğme, kısa ve basılı E, fareyle seçme, ortada vazgeçme, komutların sonucu, menüde kapanma, ıslık, köyde duymaması · üç telefon ekranında dokunarak ve çakışma |
| `yukleme` | 9 arıza (yarım paket ve WebGL 2 yokluğu dahil), yeniden deneme, dış istek, tek model indirme, köpeğin gelişi ve onsuz açılış |
| `cevrimdisi` | Kurulabilirlik, iOS açılış resimleri, internetsiz açılış, güncellemenin sonraki açılışta gelmesi, bozuk kopyadan kurtulma |
| `tur-*` | Dokuz yürüyüş rotası, yolda kapalı ev kapılarını düğmeyle açma, dururken çizimin bitmesi |
| `yayin` | Yalnız `--adres=https://…` ile. Yayındaki dosyalar, türler, başlıklar, 404, tek model isteği, ikinci yüklemede önbellek |

`npm run tarayici -- --adres=https://…` yayındaki kopyada `yayin` ve `tur-*` gruplarını koşar. `dist` aynı kaynaktan derlenmiş olmalı.

`--foto` görüntüleri `artifacts/foto/` altına küçük yazar. Yalnız değişen ekranın bir iki görüntüsüne bak.

## Tek seferlik ölçüm

`scripts/tarayici/` dosyalarını okumadan geçici klasöre kısa betik yaz ve proje kökünden çalıştır. Önce ayrı bir arka plan görevinde `npm run preview` aç, bitince kapat.

```js
const { openBrowser, wait } = await import(process.cwd() + '/scripts/tarayici/surucu.mjs')
const b = await openBrowser('http://127.0.0.1:4173/')
try {
  const p = await b.page({ size: [390, 844], phone: true, slow: 4 }) // menü açık döner
  await p.tap('#start')
  await p.eval((x, y, z) => window.ev.walker.spawn(x, y, z, 0, 0), 566, 1260, 0)
  console.log(await p.state(), p.errors, await p.photo('ad'))
} finally {
  await b.close()
}
```

`p`: `eval(fn, ...args)`, `until(fn)`, `click(seçici | [x, y])`, `tap(seçici, parmak)`, `walk()` (ilk ekrandan veya menüden oyuna), `touch(parmak, x, y)`, `lift(parmak)`, `cancel()`, `key('down' | 'up', 'KeyW')`, `press('Escape')`, `resize(w, h)`, `state()` (`page`: menünün açık sayfası, `place`: bulunulan yer), `photo(ad)`, `close()`, `requests`, `errors`, `cdp(yöntem, veri)`. `b.page` seçenekleri: `size`, `phone`, `safe: [üst, sağ, alt, sol]`, `routes: [['/world/ev-', 404 | 'fail' | Buffer]]`, `init`, `slow`, `go: false`, `worker: true` (servis çalışanı yanıt verir, `window.ev` olmaz). Sahne: `window.ev.walker`, `.renderer`, `.camera`.

## Tuzaklar

- `denetim.mjs` sayfaları köpeği indirmez: peşimizden gelir, kapı açar, görünürken çizimi sürdürür, bu da durgunluk ve kapı ölçümlerini bozar. Köpekli sayfa `browser.page({ dog: true })` ile açılır. Köpeğin davranışı değişince öbür grupları da bir kez köpekle dene.
- Beklenmedik sonuçta önce betiği şüpheli say, olayları kaydedip bak.
- Görünür pencere açma, kullanıcının ekranına karışır.
- FPS ölçerken sayfaları tek tek koş ve `?stats=1` farkını yaz. `slow` yalnız işlemciyi yavaşlatır, telefon GPU'sunu göstermez.
- Safari, Firefox, gerçek telefon ve ekran okuyucu bu araçla doğrulanmış sayılmaz.
- Kalıcı kontrolü `scripts/tarayici/denetim.mjs` içindeki ilgili gruba ekle.
