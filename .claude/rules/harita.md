---
paths:
  - "src/world.ts"
  - "src/scene.ts"
  - "src/nav-patches.ts"
  - "src/gates.ts"
  - "scripts/avlu.mjs"
  - "scripts/assets.mjs"
  - "world.lock.json"
  - "tests/{walk,map,scene}.test.mjs"
---

- Geometri kilitli, yalnız kullanıcı isteyince `scripts/avlu.mjs` ile değişir. Konum ve dönüş birimlerini `docs/HARITA.md` üzerinden kontrol et.
- Çarpışma sorununu iki yönde dene, önce dar bir regresyon testi ekle. Düzeltme `src/nav-patches.ts` içinde yerel kayıttır, `walk.bin` değişmez.
- Bir katın geçişini açarken üst üste duran katlara yol açma. Sıkışınca modeli taşıma, başka kata sıçratma, eşiği tüm harita için yükseltme.
- Eş düzlemli yüzey titrerse `scene.ts` içindeki `backing` listesine bak, geometriye dokunma.
- Tarayıcıda dene: `npm run tarayici -- tur harita yukleme kapi`.
