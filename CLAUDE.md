# Dağ Evi · çalışma sözleşmesi

Kullanıcıya Türkçe yanıt ver. Ürün, teslim edilen evin içinde birinci şahıs bakışıyla serbestçe yürünen, masaüstü ve telefonda açılan tek oyunculu Three.js uygulamasıdır. Çalışan kodu geliştir, baştan proje üretme.

## Değişmezler

1. Kullanıcının son talebi ve açık kararları geçerlidir. Alınmış onayı tekrar isteme. Yalnız inceleme istenirse dosya değiştirme.
2. Özgün sahne `assets/Dag-Evi.glb`. Oda, kat yüksekliği, yön, mobilya, doku, renk ve ölçek korunur. Ölçeksiz PDF yalnız görsel bağlamdır.
3. GLB'yi yeniden dışa aktarma, küçültme, yeniden örnekleme, parçalama veya değiştirme. Yerine örnek ev koyma. Üretim derlemesi kaynakla aynı baytları verir. Eşitlik hatasını SHA kaydını veya testi değiştirerek çözme. Engeller `Walk` ve ayrı yürüyüş verisiyle çözülür.
4. Statik Vite + Three.js + TypeScript, Node 24, npm kilidi, hedef Vercel. Sunucu, veritabanı, hesap, API anahtarı, kullanıcı takibi, dış model servisi, silah ve çatışma ekleme.
5. Önce ölç. Başarılı özelliği yeniden yazma. İlgisiz refaktör, paket yükseltmesi ve bağımlılık ekleme. Kullanıcının yerel değişikliklerini koru.
6. İstenmedikçe commit, push, yükleme veya dağıtım yapma. İzin varsa yalnız istenen Vercel ortamı ve proje kapsamını kullan.
7. Çalıştırmadığın komuta başarılı deme. Ekran, cihaz, FPS ve dağıtım sonucunu ölçmeden bildirme. Öykünmeyi fiziksel cihazdan ayrı yaz.

## Kod haritası

| Dosya | İçerik |
| --- | --- |
| `src/world.ts` | Kat, 23 konum, `room`, `Place` (ekrandaki ad), `Walk` (çarpışma, hareket) |
| `src/nav-patches.ts` | Yürüyüş ağına yerel düzeltmeler |
| `src/scene.ts` | İndirme, SHA, GLTF, ufuk, çözünürlük, çizim |
| `src/input.ts` | Klavye, fare kilidi, dokunma, joystick |
| `src/main.ts` | Menü, oyun, pencereler, hata ekranı, kare döngüsü |
| `index.html`, `src/style.css` | Arayüz ve ekran boyutları |
| `docs/HARITA.md` | Koordinat ve birimler. Yalnız harita işinde |

## Doğrulama

- `npm run ozet` · `npm run check`in tamamını koşar, kısa sonuç yazar. Kırılırsa sebebi gider, yeniden koş.
- `npm run tarayici -- [grup]` · üretim derlemesini gerçek Chrome'da dener. Gruplar ve ölçüm için `tarayici` skilli. Davranış veya görünüm değiştiyse ilgili grubu, iş bitince hepsini koş.
- Hata düzeltirken önce onu yakalayan dar testi yaz.

## Bağlam

- `rg -n` ile yeri bul, dosyanın yalnız ilgili satırlarını oku. Okuduğunu ve az önce yazdığını tekrar okuma. Bağımsız komutları tek çağrıda birleştir.
- `node_modules`, `dist`, `public/world`, `assets`, `referanslar`, `package-lock.json` içeriğini dökme. İkili dosyayı metin veya Base64 okuma. PDF'nin yalnız gereken sayfasını aç.
- Faz işi `/faz NN` ile yürür, adımları `.claude/skills/faz/SKILL.md` içindedir. Raporların, fazların ve Git geçmişinin tamamını yükleme.
- Bağlam sıkıştırılırken koru: açık görev, kullanıcı kararları, değişen dosyalar, ölçülen sonuçlar.
