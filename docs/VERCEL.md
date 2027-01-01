# Vercel dağıtım notları

## Proje ayarları

| Ayar | Değer |
| --- | --- |
| Root Directory | `package.json`, `assets` ve `vercel.json` içeren dizin |
| Framework | Vite |
| Node | 24.x |
| Install | `npm ci` |
| Build | `npm run build` |
| Output | `dist` |
| Ortam değişkenleri | Yok |
| API, veritabanı, sunucu işlevi | Yok |

Çıktı kök adreste sunulur. Yönlendirici yok. Tüm yolları index.html'e yönlendirmek eksik model dosyalarını gizler. /world altındaki içerik kimliği taşıyan dosyalar uzun süre saklanır. Modeli build sırasında otomatik üreten `public/world` klasörünü Git'e ekleme. Kaynak `assets` ve `world.lock.json` mutlaka depoda olmalıdır. Yerel ve uzak sürümde Node 24 ve kilit dosyasını kullan. Ayrı bir Vercel hesabı bağlantısı ZIP'te yok.

## Uygulama

1. Temiz kopyada `npm ci` ve `npm run check` çalıştır. `npm run preview` yalnız yerel testtir.
2. Kullanıcı Vercel'e yükleme istediğinde doğru hesap / takımı belirle. Git entegrasyonunda depo kökünü seç. Aktivasyonun varsayılan üretim dalını otomatik yayımlayabileceğini hesaba kat. Sadece önizleme isteniyorsa canlıya geçmeyecek bir iş akışı kullan.
3. Alternatif CLI yolunda, kullanıcı oturumunda `vercel link` ile doğru projeyi seç. `vercel deploy` ile önizleme oluştur. Proje bağlantısı, önizleme ve üretim işlemlerini birbirine karıştırma. Proje ayarlarını önce oku. Kimlik bilgilerini kod veya rapor içine koyma.
4. `dist/world` içeriğiyle gerçek yanıtları karşılaştır. `.bin` ham uygulama verisidir. Sunucunun manuel Content-Encoding başlığı eklemesi gerekmez. `.jpg` ufuk dokusudur. `npm run tarayici -- --adres=https://…` bu karşılaştırmayı ve beş rotayı yapar. Temiz sayfa, ikinci yükleme, yenileme, giriş, sahanlık ve iki çatı odasını test et.
5. Kullanıcı açıkça canlı yayın istediğinde doğrulanan dağıtımı yükselt veya eşdeğer onaylı dağıtım yolunu seç. CLI ile `vercel deploy --prod` doğrudan canlıya çıkar. Önceki kararlı sürümün kimliğini sakla. Bir hata olursa projenin Deployments ekranından geri alınacak sürümü belirle. Dönüşten sonra modeli ve rotayı tekrar doğrula.

## Kurulu uygulama

Site telefona ve masaüstüne uygulama olarak kurulur. iPhone'da Safari'de Paylaş > Ana Ekrana Ekle, Android ve masaüstü Chrome'da adres çubuğundaki yükle düğmesi. HTTPS gerekir.

- `dist/sw.js` sayfayı, evi ve üç arabayı cihazda saklar, yaklaşık 77 MB. Derlemede her dosya değişikliğinde sürümü değişir. Yeni sürüm arkada iner, sonraki açılışta devreye girer.
- Açılış ekranındaki sürüm `package.json` içindeki `version` alanıdır. Yayından önce `npm version patch --no-git-tag-version` ile artır.
- iOS açılış resmini uygulama eklendiği gün saklar. Evin dış görünüşü değişince `npm run simge` çalıştır ve sonucu depoya ekle. Eski kurulumlar yeni resmi, uygulama silinip yeniden eklenince alır.
- Giriş isteyen Vercel önizlemesinde kurulum çalışmayabilir. Kurulumu herkese açık adreste dene.

## Görünürlük

Kullanıcının ev düzeni özel olabilir. `noindex` yalnız arama motorlarına bir yönergedir. Erişim kontrolü sağlamaz. Sitenin izleyicisi model verisini edinebilir. Herkese açmadan önce hedef görünürlüğü netleştir. `.vercelignore` CLI yüklemesinden referansları ayırır. Git ile yayımlarken Vercel kaynak depoyu görebilir, ancak dışarı sunulan statik içerik `dist` ile sınırlıdır. Git deposunun gizlilik ayarını ayrıca koru.
