# Faz 09 · Vercel önizleme

**Amaç** · Yerel sürüm adayını hedef Vercel projesindeki önizlemede doğrulamak. Bu adım canlıya çıkmaz.

**Oku** · `docs/VERCEL.md`, `vercel.json`, `.vercelignore` ve `reports/08.md`.

1. `npm run check` ve çıktı kontrolünü yap. Kullanıcı önizleme için henüz dağıtım talep etmediyse bu aşamada yalnız yerel hazırlığı tamamla. Hedef hesabın ve proje adının doğru olduğundan emin ol. Kullanıcı mevcut projeyi belirttiyse ikinci bir proje oluşturma. Token isteme veya repoya ekleme.
2. İzinli yöntemi kullan. Git entegrasyonunda yalnız onaylanmış önizleme dalını gönder. CLI kullanılırsa doğru bağlantıdan sonra proje kökünde `vercel deploy` çalıştır. İki yolu art arda kullanma. `--prod` kullanma. Korumalı önizlemede oturum açma ekranı görürsen erişim ayarını kendiliğinden gevşetme.
3. Gerçek URL'de HTTPS, tek model isteği, 200 yanıtı, beklenen bayt miktarı ve dosyanın HTML olmadığı kontrol edilsin. JS, fontlar ve ufuk dokusu doğru MIME ile gelmeli. İndirilen modelin sıkıştırması açılınca SHA-256 kaydıyla eşleşmeli. İkinci yüklemede önbelleği gözle.
4. Giriş → garaj → bahçe → çatı rotasını masaüstünde ve mümkünse telefonda dene. Tarayıcı hatalarını kaynak sürüm ve cihazla beraber raporla. Özel ekran görüntüleri veya yetkilendirme sırrı kaydetme.

**Kabul** · Önizleme gerçekten yüklenmiş, doğrulanmış ve canlı alan adı etkilenmemiştir. Erişim yoksa yapılan yerel kontroller ve kalan doğrulamalar `partial` olarak kaydedilir.

**Teslim** · `reports/09.md` içinde gerçek önizleme adresi, sürüm kimliği, kontroller ve kalan engel. Sırada `/faz 10` var.
