---
name: faz
description: "Dağ Evi için seçilen geliştirme fazını uygular, test eder ve kaydeder."
argument-hint: "[00-10 | devam]"
disable-model-invocation: true
---

İstenen faz veya devam yönlendirmesi aşağıdadır.

$ARGUMENTS

Bunu bir talep olarak yorumla, kabuk komutu olarak çalıştırma. Varsayılan tek fazdır, birden fazlası istenirse sırayla yap.

1. `node scripts/phase.mjs` ile durumu gör. "devam" için önerilen numarayı al. Yalnız doğruladığın iki haneli numarayla `node scripts/phase.mjs NN` çalıştır, metni dosyadan ayrıca okuma. Faz `working` kalmışsa önce mevcut diff'i ve `reports/NN.md` dosyasını denetle.
2. `phases/state.json` içinde yalnız bu kaydın `status` değerini `working` yap. Fazın "Oku" listesinden göreve gereken bölümleri aç. Eski rapor gerekirse önce `rg -n "^## |Açık" reports/NN.md` ile yerini bul.
3. Önce `npm run ozet` ve ilgili `npm run tarayici -- grup` ile bugünkü hâli ölç. Görevleri sırayla yap. Çalışan maddeyi yeniden yazma, sonucu kaydet.
4. Bitince `npm run ozet`, ardından `npm run tarayici` hepsini koş. Yeni davranışın kontrolünü geçici betikte bırakma, ilgili teste veya gruba ekle.
5. `reports/SABLON.md` düzeninde en çok 60 satırlık `reports/NN.md` yaz. Aynı kayda `status`, `date`, `report` ve tek cümlelik `result` geçir. `done` yalnız zorunlu maddeler doğrulandıysa, `partial` eksik doğrulama varsa, `blocked` gerçek engelde. Seçilmeyen opsiyonel faz `optional` kalır.
6. Dağıtım isteği ve hedef izni yoksa yerel doğrulamayla sınırla. Fiziksel cihaz gibi doğrulanamayanı açık yaz, bağımsız işleri sürdür.

Türkçe kısa özetle bitir: sonuç, değişenler, gerçek test çıktısı, açık risk, sıradaki komut. Sonraki fazın yeni oturumda veya `/clear` sonrasında başlatılmasını öner, gereken her şey dosyalarda kayıtlıdır.
