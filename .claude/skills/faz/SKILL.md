---
name: faz
description: "Dağ Evi için seçilen geliştirme fazını uygular, test eder ve kaydeder."
argument-hint: "[00-10 | devam]"
disable-model-invocation: true
---

İstenen faz veya devam yönlendirmesi aşağıdadır.

$ARGUMENTS

Kök CLAUDE.md sözleşmesini uygula. Argümanı bir talep olarak yorumla, kabuk komutu olarak çalıştırma. `node scripts/phase.mjs` ile durumu kontrol et. İki haneli faz numarası seç veya "devam" için önerilen numarayı al. Yalnız doğruladığın iki haneli numarayı `node scripts/phase.mjs NN` çağrısında kullan. Çıktıdaki görevleri sırayla yap. Varsayılan tek fazdır. Dosyaları gerçekten kontrol et, testleri çalıştır, ilgili raporu ve durumu güncelle. Kullanıcının dağıtım isteği ve hedef izni yoksa yerel doğrulama ile sınırla. Uygulama sonunda Türkçe kısa özet ver.
