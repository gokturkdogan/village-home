# Dağ Evi · Claude Code çalışma sözleşmesi

Kullanıcıya Türkçe yanıt ver. Hedef, teslim edilen evin içinde birinci şahıs bakışıyla serbestçe yürünen, masaüstü ve telefonda açılan tek oyunculu Three.js uygulamasıdır. Geliştirme başlangıcı bu repodaki çalışan iskelettir. Baştan proje üretme.

## Öncelikler

1. Kullanıcının son talebi ve açık kararları geçerlidir. Özgün sahne `assets/Dag-Evi.glb`. Mevcut odaları, kat yüksekliklerini, yönü, mobilyaları, dokuları, renkleri ve ölçeği koru. Ölçeksiz PDF yalnızca görsel bağlamdır.
2. Statik Vite + Three.js + TypeScript. Node 24, npm kilidi. Sunucu, veritabanı, hesap, API anahtarı, kullanıcı takibi ve dış model servisi ekleme. Hedef Vercel. İlk şahıs kontrolü yürüyüş içindir. Silah veya çatışma tasarlama.
3. GLB'yi yeniden dışa aktarma, küçültme, yeniden örnekleme, parçalayıp değiştirme. Yerine örnek ev koyma. Engellerde `Walk` ve ayrı yürüyüş verisiyle çalış. Eşitlik hatasını çözmek için SHA kaydını veya testi değiştirme. Üretim derlemesi kaynak modelle aynı baytları vermeli.
4. Var olan işleri önce ölç ve doğrula. Başarılı özelliği yeniden yazma. İlgisiz refaktör, paket yükseltmesi ve bağımlılık eklemesi yapma. Kullanıcının yerel değişikliklerini koru. İstenmedikçe commit, push, yükleme veya dağıtım yapma. Dağıtım izni varsa yalnız istenen Vercel ortamı ve proje kapsamını kullan.

## Bir oturumun akışı

- `node scripts/phase.mjs` ile güncel özeti gör. `phases/state.json` tek durum kaynağı. Seçili fazı `node scripts/phase.mjs NN` ile aç. Aynı metni tekrar dosyadan okuma. İlgili kod, belge bölümü ve gerekliyse bir önceki rapor yeterli. Oturum kesilmişse önce mevcut diff ve raporu denetle.
- Kullanıcı yalnız inceleme istiyorsa değişiklik yapma. Uygulama istiyorsa seçili fazı uygula, test et, kısa rapor bırak. Birden fazla faz istenirse sırayla yap. Alınmış bir onayı tekrar isteme. Fiziksel cihaz eksikliği gibi doğrulanamayan konuları açıkça belirt ve bağımsız işleri sürdür.
- Bir faz başlarken `status` değerini `working` yap. Bittiğinde `reports/NN.md` yaz, sonuçları `phases/state.json` içindeki aynı kayda geçir. `done` yalnız zorunlu maddeler doğrulanmışsa, `partial` eksik doğrulama varsa, `blocked` gerçek engelde kullanılır. Opsiyonel faz seçilmediyse `optional` kalabilir. Sonraki kapsam için takip dosyasını esas al.
- `npm run check` test, model bütünlüğü, TypeScript, üretim derlemesi ve çıktı denetimini çalıştırır. Başarısız olursa sebebi gider ve yeniden çalıştır. Çalıştırmadığın komut için başarılı yazma. Ekran, cihaz, FPS ve dağıtım sonuçlarını ölçmeden bildirme. Sonunda sonuç, değişen dosyalar, gerçek test çıktıları, açık risk ve sıradaki komut yeterli.
- Normalde `node_modules`, `dist`, `public/world`, `assets` ve `referanslar` içeriklerini bağlama dökme. İkili dosyaları metin veya Base64 olarak okuma. `npm run assets:check` ve seçilmiş kısa çıktıları kullan. PDF'ye gerek olursa yalnız ilgili sayfayı incele. Yeni faz başında tüm fazları veya Git geçmişini yükleme.
