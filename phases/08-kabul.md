# Faz 08 · Sürüm adayı ve regresyon

**Amaç** · Temiz klonda tekrar üretilebilen statik bir dağıtım adayı çıkar.

**Oku** · `docs/KABUL.md`, `tests/`, `vercel.json` ve önceki raporlardaki açık maddeler. Kullanıcının yerel çalışma ağacını temizleme.

1. Güncel dosyaların bağımsız temiz kopyasında Node 24 ile `npm ci` ve `npm run check` çalıştır. Kurulu paketleri ve üretim klasörünü taşımadan tekrar et. Kodlamadaki Türkçe karakterlerin ve gizli klasörlerin taşındığını doğrula.
2. Masaüstü ve mobil kontrolleri kabul tablosuyla eşleştir. Tekrar eden kontrolleri mümkün olduğunda otomatikleştir. Fare kilidinin reddedilmesi, WebGL 2 eksikliği, eksik dosya, yarım indirme ve sekme değişimi için temiz geri bildirim bekle. Dosya hatasını test etmek için asıl model üzerinde bozulma üretme.
3. GLB ve ufuk adreslerini, iki yönlü geçişleri, yanlış katta belirmemeyi ve 23 konumu gözden geçir. 06 atlandıysa oyun hedeflerini sürüm şartı yapma. Uygulandıysa altı fotoğraf ve yeniden başlatma testi gerekir.
4. `dist` içindeki dosyaları ve ağ isteklerini incele. Ham GLB, PDF, geliştirme kaydı, gizli dosya ve kaynak harita olmamalı. İstemci model verisinin indirilebilir olduğunu yayın kararında açıkça belirt.
5. Hareketi tamamen engelleyen hata, eksik oda veya model farklılığı varsa ilgili faza hedefli düzeltme yap ve zinciri tekrarla. Her rapora yalnız gözlenmiş sonuç yaz.

**Kabul** · Uygulanan kapsam için test sonuçları, tarayıcı matrisi, model özeti ve açık riskler yazılı. Gerçek cihaz doğrulaması yoksa "tam onay" verme. Yerel test erişimi olmayan canlı ortama dokunma.

**Teslim** · `reports/08.md` içinde sürüm adayı değerlendirmesi ve yayınlanabilirlik kararı. Sırada `/faz 09` var.
