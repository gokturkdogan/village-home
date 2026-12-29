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
- Ekrandaki ad `Place`, konumlar `stops` kaynağından gelir. Yeni oda üretme.
- Dururken çizim yok. Görüntüyü değiştiren kod `redraw()` çağırır.
- Yazı en az 14 px, dokunma alanı 44 px. Güvenli alan, görünür odak ve kısa Türkçe ileti korunur. Pencere kapanınca odak açan düğmeye, konum seçilince sahneye döner.
- Tarayıcıda dene: `npm run tarayici -- klavye masaustu dokunma hibrit yerlesim`.
