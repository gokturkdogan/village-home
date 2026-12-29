# Faz 02 · Birinci şahıs kamera ve masaüstü kontrolleri

**Amaç** · Evde rahat ve kesintisiz yürüme. Hareket oyuncunun bakışından bağımsız bir yerçekimi eksenine sahip olmalı.

**Oku** · `src/input.ts`, `src/main.ts`, `src/world.ts` içindeki Walk.update ve look.

1. Başlangıç, oyun, duraklatma, konum penceresi, odak kaybı ve geri dönüş durumlarını sırayla dene. Fare kilidi yalnız kullanıcı tıklamasıyla istenmeli. İzin reddedilirse basılı sürükleme ve yön tuşlarıyla bakılabilmeli. Esc sonrasında aynı açıda devam et.
2. WASD hareketini, analog girdiyi, Shift koşmayı ve C ile eğilmeyi doğrula. Çapraz hız düz hareketi geçmesin. Yukarı bakmak yerden havalanmaya yol açmasın. Delta süresi ve küçük hareket adımlarını koru. Pencere odağı gidince basılı tuş, fare, joystick ve hız sıfırlansın.
3. Kullanıcı için bakış hassasiyeti ve hareket sallantısı ayarı ekle. Sistemin azaltılmış hareket tercihini varsayılan olarak dikkate al. Ayarlar yalnız oturum belleğinde tutulabilir. İlk açılışta normal göz yüksekliği 153 cm, eğilme 108 cm.
4. Boş alanda 30, 60, 120 Hz girdilerini aynı süreyle dene. Hızlanma, yavaşlama, pitch sınırları ve ilk kare sıçramasını testle. Her yeni dinleyicinin yaşam döngüsünü gözden geçir.

**Kabul** · Bir saniye düz yürüyüş ölçümleri arasındaki fark 4 cm'den azdır. Oyun durduğunda konum ve bakış sabittir. Menü ile oyun arasında 10 geçişte kilit, hız ve tuş sızıntısı yoktur. `npm run check` geçer.

**Teslim** · `reports/02.md` ve masaüstü kontrol tablosu. Sırada `/faz 03` var.
