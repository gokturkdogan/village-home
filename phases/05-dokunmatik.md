# Faz 05 · Telefon ve tablet

**Amaç** · Dokunmatik cihazda başparmaklarla kesintisiz yürüyüp bakabilmek. Aynı sahne ve çarpışma hattını kullan.

**Oku** · `src/input.ts`, `src/style.css`, `src/main.ts` ve `docs/KABUL.md`.

1. Sol joystick, sağda sürükleme ve koşma düğmesini aynı anda dene. Her parmak ayrı pointerId tutmalı. Kaydırma ekranı oynatmamalı. Dokunmatik kullanıcıdan fare kilidi isteme. Hibrit cihazda fare ile dokunmayı birbirine kilitleme.
2. `pointercancel`, kaybolan yakalama, uygulama değişimi, ekran döndürme ve sekmeye dönüş senaryolarını dene. Hız ve joystick merkezlensin. Açılan menüde kayıtlı sürükleme kalmasın.
3. Güvenli alanlar, tarayıcı araç çubukları ve çentiği hesaba kat. Başparmak alanlarını üst üste bindirme. Portre görünümünü koru. Donanım tam ekran veya yön kilidini reddederse oyunu durdurma.
4. Desteklenen iPhone Safari ve Android Chrome'da en az birer tur hedefle. Her cihazda giriş, mutfak, iki merdiven ve sinema arasında gezin. Modelin tamamı aynı kalmalı. Dar donanım için çözünürlüğü veya gereksiz çizimleri azalt. Cihaz yoksa emülasyonla yapılan testi ayrı kaydet.

**Kabul** · Aynı anda hareket ve bakış çalışır. Döndürme sonrası menüye ve duraklatmaya erişilir. Çift parmak bırakılınca yürüyüş sonlanır. `npm run check` geçer. Fiziksel cihazda gözlenmeyen madde açık bırakılır.

**Teslim** · `reports/05.md` ve test edilen cihaz listesi. Kullanıcı oyun görevini seçtiyse `/faz 06`, aksi halde `/faz 07`.
