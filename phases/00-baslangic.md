# Faz 00 · Başlangıcı doğrula

Bu oturumda projeyi çalıştır, sahneyi doğrula, yalnız kurulumu engelleyen sorunları gider. Yeni iskelet üretme. Kök `CLAUDE.md` geçerlidir.

**Kapsam** · `package.json`, `world.lock.json`, `docs/HARITA.md` ve gerekirse `docs/KABUL.md`.

1. Bulunduğun dizinde package.json ve assets/Dag-Evi.glb mevcut olsun. ZIP ile gelen, henüz Git'e alınmamış klasör geçerlidir. Bir üst dizine gereksiz kurulum yapma. Node 24.x ve npm sürümünü kaydet. Yanlış sürümde mevcut sürüm yöneticisini tercih et.
2. `npm run assets:check` çalıştır. Kaynak 37.197.136 bayt, özet `f14ac8295e8ac65c…`. Git LFS işaret metni, eksik dosya veya ASCII bozulması varsa hash'i güncelleme. Özgün ZIP'ten yalnız hatalı dosyayı geri al.
3. `npm ci` ve `npm run check` çalıştır. Kurulum için ağ gerekir. Daha önce başarılı kurulum varsa ve kilit aynıysa sonraki fazlarda yeniden kurma. İlk test sayısını, Node uyarılarını, model ve çıktı boyutunu raporla.
4. `npm run dev` başlat. Yazdığı yerel adreste WebGL 2 destekli bir tarayıcıda oda, malzeme, dağ ve kapıların göründüğünü doğrula. Yüklenme, Gezintiye başla, ileri yürüme, Esc ve Konum seç akışını dene. Komut satırı testleri gerçek tarayıcı doğrulamasının yerini tutmaz.
5. Bu başlangıç paketinin hazırlandığı uzak tarayıcı WebGL 2 açamadı. Aynı engel varsa hata metnini, ortamı ve yapılan diğer testleri raporla. Kaliteyi düşürerek veya fotoğraf koyarak kapatma. Cihaz doğrulaması açıksa `partial` bırak. Diğer uygulanabilir fazlara engel oluşturma.

**Kabul** · Model kontrolü, temiz bağımlılık kurulumu, test ve üretim derlemesi başarılıdır. 3B görünüm ve bir hareket gerçek cihazda gözlenmiştir.

**Teslim** · `reports/00.md`, `phases/state.json` ve gerekliyse hedefli kurulum düzeltmesi. Bu fazda Vercel bağlantısı oluşturma. Sırada `/faz 01` var.
