---
paths:
  - "index.html"
  - "src/main.ts"
  - "src/input.ts"
  - "src/style.css"
  - "tests/input.test.mjs"
---

- Oyun ekranındaki düğmeyi `tap()` ile bağla. Tarayıcı ikinci parmaktan `click` üretmez.
- Fare kilitliyken `setPointerCapture` hata verir, dokunma konumu donar. `hold()` ve `locked()` kullan.
- Kilidi yalnız fareyle tıklama ister. Menü, odak veya görünürlük kaybı ve ekran dönmesi bütün girdiyi ve hızı sıfırlar.
- Haritadaki iğneler ve menüdeki Işınlan düğmeleri (`data-stop`, `index.html`) `stops` kaynağından gelir. Yeni oda üretme. Bulunulan yerin adı ekranda yazmaz, ilk ekranda "Oyuna başla", sürüm ve üç sayfa (Ayarlar, Hakkında, Kaynaklar) vardır. Sayfalar canlı köy görüntüsünün ortası karartılarak açılır (kullanıcı kararı).
- Dururken çizim yok. Görüntüyü değiştiren kod `redraw()` çağırır.
- Yazı en az 14 px, dokunma alanı 44 px. Güvenli alan, görünür odak ve kısa Türkçe ileti korunur. Menü tam ekran sayfadır, ayarlar pencere değildir. Pencere kapanınca odak açan düğmeye, haritada yer seçilince sahneye döner.
- Tarayıcıda dene: `npm run tarayici -- acilis menu klavye masaustu dokunma hibrit yerlesim`.
