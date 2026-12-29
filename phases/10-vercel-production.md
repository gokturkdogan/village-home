# Faz 10 · Vercel canlı sürüm ve geri dönüş

**Amaç** · Onaylı sürümü aynı içerikle yayımla ve başarısızlık halinde dönüş yolunu doğrula.

**Oku** · `docs/VERCEL.md`, `reports/08.md` ve `reports/09.md`. Fazın incelenmesi veya projenin dağıtıma hazırlanması, tek başına canlı yayına izin vermez.

1. Kullanıcının canlı yayın talebini, hedef projenin sahibini ve görünürlüğü doğrula. Daha önce verilmiş açık izin varsa tekrar isteme. Evin model verisinin tarayıcıya indiğini bilerek hareket et. Özel projeyi herkese açma. Kullanıcının onayladığı alan adı dışında DNS veya erişim değiştirme.
2. Önizlemedeki sürüm ile canlı adayının kaynak ve dosya özetlerini karşılaştır. Fark varsa önizlemeyi yenile. `npm run check` başarısızken canlıya geçme. Önceki iyi dağıtım kimliğini kaydet. İlk dağıtımsa eski sürüm bulunmadığını yaz.
3. Onaylı tek yöntemi kullan. Mümkünse doğrulanan Vercel dağıtımını canlıya yükselt. Alternatif olarak onaylı üretim dalı veya CLI ile `vercel deploy --prod` kullan. Tek işlemden sonra durum sonucunu bekle.
4. Gerçek canlı URL'de temiz sekmede yükleme, hareket, kapı, merdiven, mobil yön değiştirme ve yenileme testleri yap. Modeli kilit kaydıyla, konumları önizlemeyle karşılaştır. İlk yükleme, erişim ve varlık önbelleğini kaydet.
5. Kritik hata varsa önceden yetki verilen geri dönüşü uygula veya proje sahibine ilgili sağlam sürümle kesin işlemi bildir. Denenmemiş geri dönüşe başarılı deme. İlk dağıtımda erişimi durdurma veya önceki proje ayarını geri alma kararını kullanıcıyla yönet.

**Kabul** · Adres, tarih, gerçek dağıtım ve önceki sürüm kimliği, SHA-256, doğrulanan cihazlar, kalan riskler ve geri dönüş yolu kayıtlıdır.

**Teslim** · `reports/10.md` ve güncel `phases/state.json`. Yayın yapılmadıysa açıkça yaz. Sonraki kapsamı kullanıcı belirler.
