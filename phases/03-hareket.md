# Faz 03 · Duvarlar, döşeme ve merdivenler

**Amaç** · Ev ve bahçe kesintisiz bir yürüyüş alanı olmalı. Geçişi sahnenin şeklini değiştirerek düzeltme.

**Oku** · `docs/HARITA.md`, `tests/walk.test.mjs`, `src/world.ts`. Mevcut 4 cm ağın kapsamını ölçmeden fizik motoru kurma.

1. Ön patikadan salona, garajdan hole, salondan ateş çukuruna yürü. İki U merdiveni ve çatı koridorunu iki yönde geç. Dar kapılarda sağ ve sol pervaza çapraz yürü. Üst kattaki daireler, giyinme geçişi ve banyolar boyunca duvar atlanmadığını kontrol et.
2. Masa, mutfak adası, araba, koltuk, küvet, korkuluk ve cam önünde koş. Kısa kare takılmalarını simüle et. Oyuncunun zeminden ve korkuluktan atlamasına izin verme. Hem yatay hem düşey komşuluğu koru.
3. Sorunlu koordinatı logla ve önce aynı hareketi üreten test ekle. Yerel düzeltmeleri gerekirse `src/nav-patches.ts` içinde küçük, belgelenmiş koordinat bölgelerine uygula. Orijinal walk.bin ve GLB sabit kalır. Büyük görünmez yolu, evrensel yüksek adım toleransını ve en yakın kata otomatik ışınlanmayı çözüm olarak kullanma.
4. Merdivende düşey kamera geçişini yumuşat. Alçak çatı ve tavan birleşimlerinde kafa yüksekliğini kontrol et. Yürüyüş ağı statiktir. Gelecekte hareketli eşya eklenirse ayrı bir geçici çarpışma katmanı gerekir.

**Kabul** · Tüm kayıtlı konumlara ön kapıdan ulaşılır. Menüyü kullanmadan üst katlara çıkılıp inilebilir. En az üç ilave engel testi ve gerçek tarayıcı yürüyüş kaydı bulunur. `npm run check` geçer.

**Teslim** · `reports/03.md` ile sorunlu koordinatlar ve çözüm. Sırada `/faz 04` var.
