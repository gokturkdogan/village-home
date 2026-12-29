# Önce burayı aç

Bu klasör doğrudan projenin köküdür. ZIP'i tamamen çıkar. VS Code veya Claude Code ile içinde `package.json` ve `CLAUDE.md` olan `dag-evi-fps` klasörünü aç. Klasörü bütün olarak kullanmak gizli dosyaları korur. Node.js 24.x, npm ve Claude Code gereklidir. İlk bağımlılık kurulumunda internet gerekir.

### Claude Code içinde

1. Terminalde proje kökünde `claude` çalıştır veya Claude Code eklentisinde yeni oturum aç.
2. Claude'un sohbet alanına `/faz 00` yaz. Bu bir terminal komutu değildir.
3. Sonuca bak. Geliştirmeyi sürdürmek için `/faz devam` veya belirli faz için `/faz 01` kullan. `/durum` güncel özeti verir. Her fazı yeni oturumda veya `/clear` sonrasında başlat. Kayıtlar dosyalarda durur, uzayan oturum ise her adımda bütün geçmişi yeniden okur.
4. `/faz 06` yalnızca fotoğraf avını da istersen kullanılır. Normal akış 05'ten 07'ye geçer. Vercel önizlemesi ve canlı dağıtım ayrı adımlardır.

### Komut görünmezse

Terminalde `npm run claude:kur` eksik proje komutlarını tamamlar ve mevcut dosyaların üzerine yazmaz. `.claude` dosyalarını değiştirirsen `npm run claude:kur -- --yedekle` yedeği günceller. Claude Code oturumunu yeniden aç. Alternatif olarak aşağıdaki metni doğrudan Claude'a yapıştır.

```text
Bu klasördeki CLAUDE.md talimatlarıyla çalış. node scripts/phase.mjs komutuyla durumu gör ve node scripts/phase.mjs 00 çıktısındaki yalnız Faz 00 işlerini uygula. Hazır projeyi baştan oluşturma. npm ci ve npm run check çalıştır. İmkân varsa WebGL 2 destekli tarayıcıda gerçek modeli doğrula. Haritayı, odaları, mobilya ve dokuları değiştirme. Veritabanı, backend veya kimlik doğrulama ekleme. Vercel hedefi için şimdilik yayın yapma. Kısa Türkçe kanıt raporu ver, reports/00.md ve phases/state.json dosyalarını güncelle. Sonraki faza kendiliğinden geçme.
```

### Kendin çalıştırmak istersen

```sh
npm ci
npm run check
npm run dev
```

Terminalin verdiği yerel adresi aç. `index.html` dosyasına çift tıklamak bu projeyi başlatmaz. Ayrıntılar `README.md` ve `docs/` içinde. Paket bir kaynak deposu başlangıcıdır. Gizli `.git` geçmişi ve kullanıcıya bağlı hesap ayarları içermez.
