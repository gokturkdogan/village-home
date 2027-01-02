// The walk grid of the wide house. walk.bin holds the grid of the old one and never changes:
// src/genis.ts says where each of its places is now. The ground floor was furnished anew, so its
// floor is laid here. All bounds are design centimetres of the wide house. Each area must have a
// real floor and headroom in the GLB (checked in tests/map.test.mjs). Never use this to bridge a
// gap or a wall.
import { ENTRY, STAIR, bend, front, left, middle, rear, right, roomAt, rooms } from './genis.ts'
import type { Knots } from './genis.ts'
import { COLUMNS, NORTH, WEST } from './world.ts'
// `over` lifts the ground that is already there, for a floor laid on the old lawn.
export type Patch = {
  name: string
  x: [number, number]
  y: [number, number]
  z: number
  over?: boolean
}
// The rooms of the ground floor with 22 cm kept free along their walls, and the ways through
// the doors. The stairs come from the old grid.
export const ground: Patch[] = [
  { name: 'Mutfak ve salon', x: [-60, 1060], y: [-64, 592], z: 0 },
  { name: 'Vestiyer', x: [-60, 424], y: [648, 912], z: 0 },
  { name: 'Vestiyer kapısının geçidi', x: [248, 292], y: [592, 648], z: 0 },
  { name: 'Giriş holü', x: [696, 860], y: [592, 912], z: 0 },
  { name: 'Kitaplığın önü', x: [860, 1060], y: [592, 680], z: 0 },
  { name: 'Merdiven önü', x: [471, 539], y: [592, 612], z: 0 },
  { name: 'Merdiven altının önü', x: [567, 651], y: [592, 612], z: 0 },
  { name: 'Giriş kapısının geçidi', x: [236, 308], y: [912, 980], z: 0 },
  { name: 'Teras kapısının geçidi', x: [452, 576], y: [-132, -64], z: 0 },
  { name: 'Garaj kapısının geçidi', x: [-120, -60], y: [728, 784], z: 0 },
  { name: 'WC kapısının geçidi', x: [860, 912], y: [748, 792], z: 0 },
  { name: 'Misafir WC', x: [920, 1064], y: [740, 912], z: 0 },
]
// Its furniture as it stands, and with a `z` what is new upstairs. The room for the visitor is
// added below.
type Box = { name: string; x: [number, number]; y: [number, number]; z?: number }
type Disc = { name: string; at: [number, number]; r: number; z?: number }
const ROOM = 20
export const furniture: (Box | Disc)[] = [
  { name: 'Mutfak dolapları', x: [-82, -17], y: [-86, 516] },
  { name: 'Evye tezgâhı', x: [-82, 324], y: [-86, -22] },
  { name: 'Mutfak adası', x: [66, 184], y: [62, 378] },
  { name: 'Ada tabureleri', x: [182, 216], y: [88, 352] },
  { name: 'Yemek masası, yan sandalyeler', x: [264, 466], y: [82, 218] },
  { name: 'Yemek masası, baş sandalyeler', x: [312, 418], y: [-2, 302] },
  { name: 'Büyük bitki', at: [706, -26], r: 56 },
  { name: 'Teras kapısının perdesi', x: [332, 378], y: [-86, -72] },
  { name: 'Ayaklı lamba', at: [785, -31], r: 15 },
  { name: 'Berjer', x: [824, 922], y: [-40, 66] },
  { name: 'Yan sehpa', at: [800, 62], r: 21 },
  { name: 'Soba', x: [972, 1084], y: [-86, 126] },
  { name: 'Puf', at: [966, 212], r: 26 },
  { name: 'Kanepe', x: [666, 768], y: [196, 506] },
  { name: 'Kanepenin uzanma yeri', x: [666, 852], y: [192, 298] },
  { name: 'Kanepe arkası konsolu', x: [628, 660], y: [214, 470] },
  { name: 'Orta sehpa', x: [831, 925], y: [306, 454] },
  { name: 'Televizyon ünitesi', x: [1036, 1084], y: [158, 638] },
  { name: 'Kitaplık', x: [884, 1084], y: [672, 706] },
  { name: 'Süpürge dolabı', x: [-82, -18], y: [516, 614] },
  { name: 'Ayna konsolu', x: [714, 846], y: [903, 935] },
  { name: 'Ayna yanındaki bitki', at: [867, 914], r: 17 },
  { name: 'Gardırop', x: [388, 445], y: [628, 935] },
  { name: 'Ayakkabılık', x: [-79, 191], y: [628, 662] },
  { name: 'Şemsiyelik', at: [357, 917], r: 10 },
  { name: 'Yan giriş bankı', x: [-72, 108], y: [883, 935] },
  { name: 'Askı ve ayakkabı tepsisi', x: [-82, -44], y: [820, 880] },
  { name: 'Yeni merdiven boşluğunun korkuluğu', x: [460, 565], y: [612, 619], z: 306 },
  { name: 'Yeni merdivenin yanındaki duvar', x: [660, 703], y: [614, 935], z: 306 },
  { name: 'WC tezgâhı', x: [1036, 1084], y: [719, 917] },
  { name: 'Klozet', x: [940, 979], y: [863, 917] },
  { name: 'Rezervuar duvarı', x: [899, 1084], y: [915, 935] },
  { name: 'Havluluk', x: [899, 910], y: [845, 895] },
  { name: 'Çamaşır dolabı', x: [-87, 0], y: [396, 609], z: 306 },
  { name: 'Ortak banyonun rezervuar duvarı', x: [-87, -68], y: [623, 935], z: 306 },
  { name: 'Ortak klozet', x: [-69, -16], y: [646, 748], z: 306 },
  { name: 'Ortak banyo dolabı', x: [4, 72], y: [623, 658], z: 306 },
  { name: 'Duşakabinin yan camı', x: [-87, 17], y: [763, 767], z: 306 },
  { name: 'Duşakabinin sabit camı ve kapısı', x: [8, 17], y: [842, 935], z: 306 },
  { name: 'Duş taburesi', x: [-66, -34], y: [889, 919], z: 306 },
  { name: 'Duş bataryası', x: [-37, 5], y: [920, 935], z: 306 },
  { name: 'Ortak banyo lavabosu', x: [40, 224], y: [885, 935], z: 306 },
  { name: 'Basamak taburesi', x: [107, 149], y: [890, 918], z: 306 },
  { name: 'Ortak banyonun havluları', x: [221, 230], y: [677, 863], z: 306 },
  { name: 'Ortak çamaşır sepeti', at: [205, 806], r: 19, z: 306 },
  { name: 'Çocuk yatağı', x: [-87, 16], y: [-53, 170], z: 306 },
  { name: 'Çocuk odasının pencere bankı', x: [20, 262], y: [-86, -32], z: 306 },
  { name: 'Çocuk kitaplığı', x: [231, 262], y: [-34, 114], z: 306 },
  { name: 'Çocuk dolabı', x: [202, 262], y: [114, 257], z: 306 },
  { name: 'Çocuk odasının ayakkabı bankı', x: [231, 262], y: [257, 372], z: 306 },
  { name: 'Oyuncu masası', x: [-87, -17], y: [230, 380], z: 306 },
  { name: 'Oyuncu koltuğu', at: [22, 311], r: 36, z: 306 },
  { name: 'Armut koltuk', at: [90, 334], r: 42, z: 306 },
  { name: 'Ebeveyn yatağı', x: [446, 650], y: [162, 383], z: 306 },
  { name: 'Sol komodin', x: [396, 446], y: [340, 383], z: 306 },
  { name: 'Sağ komodin', x: [650, 703], y: [340, 383], z: 306 },
  { name: 'Yatak ucundaki bank', x: [466, 630], y: [106, 152], z: 306 },
  { name: 'Cam önündeki koltuk, sol', at: [856, 62], r: 45, z: 306 },
  { name: 'Cam önündeki koltuk, sağ', at: [990, 62], r: 45, z: 306 },
  { name: 'Koltukların sehpası', at: [923, 34], r: 22, z: 306 },
  { name: 'Koltuğun lambası', x: [994, 1072], y: [75, 134], z: 306 },
  { name: 'Ebeveyn odasının konsolu', x: [867, 1041], y: [264, 300], z: 306 },
  { name: 'Ebeveyn odasının bitkisi', at: [1034, 200], r: 36, z: 306 },
  { name: 'Pikap rafı', x: [275, 303], y: [66, 234], z: 306 },
  { name: 'Cam perdesi, sol', x: [279, 345], y: [-82, -69], z: 306 },
  { name: 'Cam perdesi, sağ', x: [1017, 1083], y: [-82, -69], z: 306 },
  { name: 'Camlı gardırop', x: [673, 733], y: [396, 632], z: 306 },
  { name: 'Açık gardırop', x: [1028, 1086], y: [313, 632], z: 306 },
  { name: 'Ayakkabı ve çanta rafı', x: [862, 1027], y: [313, 346], z: 306 },
  { name: 'Takı adası', x: [859, 945], y: [427, 539], z: 306 },
  { name: 'Makyaj masası', x: [883, 1006], y: [588, 632], z: 306 },
  { name: 'Makyaj pufu', at: [944, 572], r: 21, z: 306 },
  { name: 'Küvet', x: [842, 1018], y: [832, 921], z: 306 },
  { name: 'Küvetin musluğu', at: [1040, 872], r: 14, z: 306 },
  { name: 'Küvetin arkasındaki seki', x: [765, 1086], y: [919, 935], z: 306 },
  { name: 'Çift lavabo', x: [1036, 1086], y: [653, 823], z: 306 },
  { name: 'Ebeveyn klozeti', x: [673, 746], y: [858, 898], z: 306 },
  { name: 'Ebeveyn rezervuarı', x: [673, 706], y: [820, 935], z: 306 },
  { name: 'Çıtalı paravan', x: [673, 765], y: [811, 820], z: 306 },
  { name: 'Havlu rafları', x: [673, 705], y: [650, 720], z: 306 },
  { name: 'Ebeveyn havluluğu', x: [673, 684], y: [734, 786], z: 306 },
  { name: 'Bornozlar', x: [855, 936], y: [645, 668], z: 306 },
  { name: 'Çamaşır sepeti', at: [965, 669], r: 21, z: 306 },
  { name: 'Çatı sahanlığının sediri', x: [344, 600], y: [51, 123], z: 612 },
  { name: 'Çatı sahanlığının rafı', x: [344, 371], y: [216, 392], z: 612 },
  { name: 'Çatı sahanlığının tablosu', x: [592, 600], y: [196, 376], z: 612 },
  { name: 'Çatı sahanlığının bitkisi', at: [566, 580], r: 24, z: 612 },
  { name: 'Çalışma masası', x: [24, 328], y: [150, 231], z: 612 },
  { name: 'Çalışma koltuğu', at: [222, 284], r: 34, z: 612 },
  { name: 'Sunucu dolabı', x: [268, 326], y: [560, 603], z: 612 },
  { name: 'Bar', x: [18, 232], y: [658, 760], z: 612 },
  { name: 'Sinema kuleleri ve ses dolabı', x: [612, 934], y: [170, 208], z: 612 },
  { name: 'PS5 standı', x: [932, 982], y: [178, 222], z: 612 },
  { name: 'Sinema bas hoparlörü, sağ', x: [936, 982], y: [266, 310], z: 612 },
  { name: 'Sinema bas hoparlörü, sol', at: [640, 692], r: 28, z: 612 },
  { name: 'Sinema sehpası', at: [790, 520], r: 20, z: 612 },
  { name: 'Sinema pufu, sol', at: [726, 552], r: 45, z: 612 },
  { name: 'Sinema pufu, sağ', at: [854, 552], r: 45, z: 612 },
]
// Upstairs the walls between the children's room and the suite of the parents moved. What the old
// grid knew at the height of that floor is taken out here and laid anew below. Its other end
// keeps the way to the stairs.
export const rebuilt: Patch[] = [
  { name: 'Çocuk ve ebeveyn odaları', x: [-100, 1100], y: [-100, 395], z: 306 },
  { name: 'Giyinme odası ve ebeveyn banyosu', x: [661, 1100], y: [395, 950], z: 306 },
  { name: 'Koridorun yeni ucu', x: [639, 661], y: [395, 598], z: 306 },
  { name: 'Ortak banyo', x: [-100, 236], y: [598, 950], z: 306 },
  // The attic is new up to its stairs, scripts/ev-cati-olcu.mjs has its measures.
  { name: 'Çatı odaları', x: [-100, 1100], y: [-100, 612], z: 612 },
  { name: 'Çatı, merdivenin solu', x: [-100, 236], y: [612, 950], z: 612 },
  { name: 'Çatı, merdivenin sağı', x: [452, 1100], y: [612, 950], z: 612 },
]
export const patches: Patch[] = [
  // Where the old car was part of the house. The new one drives away.
  { name: 'Garajın ortası', x: [-604, -360], y: [292, 860], z: -44 },
  // Open alcove under the upper stair flight, entered from the living area. It ends
  // where the soffit drops below 188 cm and stays clear of the lower flight's railing.
  { name: 'Merdiven altı', x: [571, 647], y: [612, 756], z: 0 },
  // The house grew here, but the old grid only had the narrow shadow of a post and a cupboard.
  { name: 'Merdiven başındaki dikme', x: [328, 360], y: [544, 588], z: 306 },
  // The rooms on the garden side of the first floor.
  { name: 'Çocuk odası', x: [-64, 240], y: [-64, 361], z: 306 },
  { name: 'Çocuk odasının kapısı', x: [156, 213], y: [361, 420], z: 306 },
  { name: 'Ebeveyn odası', x: [297, 1064], y: [-76, 278], z: 306 },
  { name: 'Ebeveyn odası, yatak tarafı', x: [297, 681], y: [278, 361], z: 306 },
  { name: 'Ebeveyn odasının kapısı', x: [308, 357], y: [361, 420], z: 306 },
  { name: 'Giyinme odasının geçidi', x: [768, 822], y: [278, 335], z: 306 },
  { name: 'Giyinme odası', x: [738, 1064], y: [335, 610], z: 306 },
  { name: 'Ebeveyn banyosunun geçidi', x: [768, 822], y: [610, 667], z: 306 },
  { name: 'Ebeveyn banyosu', x: [695, 1064], y: [667, 913], z: 306 },
  // The shared bath. Its shower is entered where the glass door stands open.
  { name: 'Ortak banyonun kapısı', x: [128, 181], y: [586, 645], z: 306 },
  { name: 'Ortak banyo', x: [-65, 208], y: [645, 913], z: 306 },
  { name: 'Duş teknesi', x: [-48, 0], y: [788, 868], z: 309, over: true },
  // The hall upstairs. Its runner lies in the middle, the old rug lay aside, and the old cupboard
  // left a gap in the floor before the dryer.
  { name: 'Çamaşır bölümünün önü', x: [24, 60], y: [420, 588], z: 306 },
  { name: 'Üst kat holünün zemini', x: [128, 636], y: [420, 516], z: 306, over: true },
  { name: 'Üst kat holünün yolluğu', x: [108, 548], y: [460, 544], z: 307, over: true },
  // The attic. Under the slopes the floor ends where a tall visitor would have to bend, in the
  // dormers it runs on up to the seats.
  { name: 'Çatı sahanlığı', x: [366, 578], y: [152, 592], z: 612 },
  { name: 'Çatı merdiveninin başı', x: [374, 424], y: [592, 616], z: 612 },
  { name: 'Çalışma odasının kapısı', x: [308, 368], y: [453, 507], z: 612 },
  { name: 'Çalışma odası', x: [98, 310], y: [172, 581], z: 612 },
  { name: 'Çalışma odasının penceresi', x: [40, 98], y: [369, 481], z: 612 },
  { name: 'Barın önü', x: [98, 210], y: [581, 634], z: 612 },
  { name: 'Sinema odasının kapısı', x: [576, 636], y: [453, 507], z: 612 },
  { name: 'Sinema odası', x: [634, 902], y: [192, 698], z: 612 },
  { name: 'Sinema odasının penceresi', x: [902, 968], y: [369, 481], z: 612 },
  // The longer front garden. The wall stands on Y 1720 and only the gates cross it. The path runs
  // straight from the garden gate to the steps. Grass grows where it lay before, with its lamps.
  { name: 'Eski giriş yolu', x: [440, 700], y: [1168, 1440], z: -49, over: true },
  { name: 'Basamakların önü', x: [140, 400], y: [1160, 1168], z: -49 },
  { name: 'Giriş yolu', x: [208, 336], y: [1168, 1688], z: -47, over: true },
  { name: 'Bahçe kapısı', x: [220, 320], y: [1688, 1752], z: -47 },
  { name: 'Kapı önü', x: [208, 336], y: [1752, 1888], z: -47 },
  { name: 'Araç yolu', x: [-712, -280], y: [1624, 1688], z: -46 },
  { name: 'Araç kapısı', x: [-700, -292], y: [1688, 1752], z: -46 },
  { name: 'Araç kapısı önü', x: [-712, -280], y: [1752, 1952], z: -46 },
  { name: 'Ön bahçe', x: [-1032, 1912], y: [1624, 1688], z: -49 },
  { name: 'Duvar dışı', x: [-1032, 1912], y: [1752, 1952], z: -49 },
  // The kitchen garden and the ground beside it, up to the left wall on X -1564.
  { name: 'Ardiye', x: [-1386, -1184], y: [1310, 1564], z: -45 },
  { name: 'Sebze bahçesi', x: [-1532, -1032], y: [-788, 1688], z: -49 },
  { name: 'Kaldırılan ağacın yeri', x: [-1032, -740], y: [1056, 1320], z: -49 },
  { name: 'Sol duvarın dışı', x: [-1532, -1032], y: [1752, 1952], z: -49 },
  // Where the old fence, the wood store and the three trees stood.
  { name: 'Eski çit hattı', x: [-124, 1592], y: [1404, 1456], z: -49 },
  { name: 'Odunluğun eski yeri', x: [1408, 1696], y: [792, 1016], z: -49 },
  { name: 'Ağaçların eski yeri', x: [964, 1720], y: [1132, 1356], z: -49 },
  { name: 'Ağaçların eski yeri, ev yanı', x: [1188, 1720], y: [1092, 1132], z: -49 },
  // The deeper back garden up to its wall on Y -1842, and what stood there: the fence and its
  // hedge, the lamps along the path, the first sauna, the first fire place and the trees.
  { name: 'Uzayan arka bahçe', x: [-1532, 1912], y: [-1808, -792], z: -49 },
  { name: 'Eski yol lambaları', x: [340, 698], y: [-792, -316], z: -49, over: true },
  { name: 'Arka yol', x: [444, 576], y: [-1708, -316], z: -47, over: true },
  { name: 'Eski arka çit', x: [-1532, 1252], y: [-792, -700], z: -49 },
  { name: 'İlk saunanın yeri', x: [-1032, -440], y: [-700, 120], z: -49 },
  { name: 'İlk sıcak havuzun yeri', x: [-480, -68], y: [-700, -316], z: -49, over: true },
  { name: 'Ateş çukurunun eski yeri', x: [1160, 1912], y: [-792, -400], z: -49, over: true },
  // The pavilion, its kitchen, and the way beside the house to the front garden.
  { name: 'Çardak tabanı', x: [1376, 1884], y: [-376, -20], z: -31, over: true },
  { name: 'Mutfak taşı', x: [1112, 1376], y: [-208, -20], z: -31, over: true },
  { name: 'Yan geçit', x: [1136, 1376], y: [-16, 4], z: -49 },
  { name: 'Yan yol', x: [1248, 1344], y: [-12, 1284], z: -47, over: true },
  { name: 'Yan yolun ön kolu', x: [340, 1240], y: [1196, 1280], z: -47, over: true },
  { name: 'Ateş çukuru taşı', x: [1292, 1888], y: [-1472, -876], z: -47, over: true },
  { name: 'Sıcak havuz taşı', x: [-908, -436], y: [-1676, -1264], z: -47, over: true },
  { name: 'Sauna terası', x: [-1048, -912], y: [-1688, -944], z: -33, over: true },
  { name: 'Sauna içi', x: [-1448, -1048], y: [-1672, -948], z: -33, over: true },
  { name: 'Sauna odunluğunun taşı', x: [-1460, -1048], y: [-928, -784], z: -45, over: true },
  { name: 'Duş ızgarası', x: [-1424, -1348], y: [-1316, -1240], z: -30, over: true },
]
// Ground taken by what scripts/avlu.mjs adds or moves, with room for the visitor. Split logs,
// the bone and the ball lie flat and can be stepped over.
export const blocks: (Box | Disc)[] = [
  { name: 'Odunluk', x: [1700, 1924], y: [728, 1200] },
  { name: 'Kütük', at: [1578, 900], r: 40 },
  { name: 'Balta sapı', at: [1548, 936], r: 24 },
  { name: 'Odun sepeti', at: [1628, 1018], r: 46 },
  { name: 'Çıra bölmesi', x: [1712, 1924], y: [592, 728] },
  { name: 'Köpek kulübesi', x: [1760, 1924], y: [1372, 1520] },
  { name: 'Mama kapları', x: [1722, 1778], y: [1342, 1430] },
  // Drawn there by scripts/kopek.mjs, in a file of its own.
  { name: 'Köpek', at: [1796, 1562], r: 46 },
  // The kitchen garden. Narrow gaps between beds in one row are closed too.
  { name: 'Mısırlar, ön', x: [-1548, -1384], y: [568, 992] },
  { name: 'Mısırlar, arka', x: [-1548, -1384], y: [28, 502] },
  { name: 'Fasulyeler, ön', x: [-1320, -1180], y: [568, 992] },
  { name: 'Fasulyeler, arka', x: [-1320, -1180], y: [28, 502] },
  { name: 'Salatalıklar, ön', x: [-1114, -1020], y: [568, 992] },
  { name: 'Salatalıklar, arka', x: [-1114, -1020], y: [28, 502] },
  { name: 'Domatesler', x: [-968, -812], y: [564, 1008] },
  { name: 'Biber ve lahana', x: [-968, -812], y: [24, 502] },
  { name: 'Serenderin alet duvarı', x: [-1490, -1376], y: [1252, 1634] },
  { name: 'Serenderin tohum rafları', x: [-1490, -1158], y: [1524, 1634] },
  { name: 'Serenderin alçak duvarı', x: [-1490, -1158], y: [1252, 1296] },
  { name: 'Süzgeçli kova', x: [-1276, -1158], y: [1252, 1340] },
  { name: 'Serender merdiveni', x: [-1364, -1278], y: [1120, 1252] },
  { name: 'El arabası', x: [-1006, -816], y: [1072, 1226] },
  { name: 'Mavi lastik', at: [568, 1350], r: 82 },
  { name: 'Mercan lastik', at: [998, 1350], r: 82 },
  // The sauna. Its two doors are in src/gates.ts.
  { name: 'Sauna arka duvarı', x: [-1482, -1432], y: [-1708, -912] },
  { name: 'Sauna pencere duvarı', x: [-1482, -1026], y: [-1708, -1658] },
  { name: 'Sauna odunluk duvarı', x: [-1482, -1026], y: [-962, -872] },
  { name: 'Sauna ön camı', x: [-1076, -1026], y: [-1708, -1188] },
  { name: 'Sauna soba duvarı', x: [-1076, -1026], y: [-1124, -912] },
  { name: 'Sıcak oda duvarı', x: [-1482, -1148], y: [-1368, -1322] },
  { name: 'Sıcak oda köşesi', x: [-1090, -1026], y: [-1368, -1322] },
  { name: 'Sauna basamakları', x: [-1482, -1284], y: [-1708, -1322] },
  { name: 'Su teknesi', x: [-1284, -1154], y: [-1708, -1618] },
  { name: 'Sıcak taşlar', x: [-1172, -1026], y: [-1708, -1562] },
  { name: 'Duş camı', x: [-1340, -1308], y: [-1368, -1200] },
  { name: 'Duş yan camı', x: [-1482, -1398], y: [-1232, -1200] },
  { name: 'Duş bataryası', x: [-1482, -1416], y: [-1368, -1200] },
  { name: 'Bornozlar ve oturma yeri', x: [-1482, -1390], y: [-1220, -912] },
  { name: 'Havlu rafları ve odunlar', x: [-1482, -1144], y: [-992, -912] },
  { name: 'Soba', x: [-1164, -1026], y: [-1080, -912] },
  { name: 'Odunluk rüzgârlığı', x: [-1482, -1444], y: [-912, -768] },
  { name: 'Odunluk direği', at: [-1046, -786], r: 22 },
  { name: 'Odun kırma kütüğü', at: [-1106, -712], r: 40 },
  { name: 'Baltanın sapı', at: [-1136, -676], r: 24 },
  { name: 'Odun sehpası', x: [-1352, -1192], y: [-758, -670] },
  // The hot tub in front of it. Its steps are laid below.
  { name: 'Sıcak havuz', at: [-670, -1518], r: 132 },
  { name: 'Sıcak havuz sobası', x: [-558, -462], y: [-1566, -1470] },
  { name: 'Sıcak havuz odunları', x: [-550, -478], y: [-1654, -1566] },
  { name: 'Bank', x: [376, 624], y: [-1808, -1708] },
  // The fire place: the wall of the fire and the lounge around it, open toward the path.
  { name: 'Ateş çukuru', at: [1590, -1174], r: 88 },
  { name: 'Ateş başı, dağ yanındaki kanepe', x: [1452, 1838], y: [-1422, -1294] },
  { name: 'Ateş başı, duvar yanındaki kanepe', x: [1710, 1838], y: [-1422, -1036] },
  { name: 'Ateş başı koltukları', x: [1442, 1738], y: [-1062, -912] },
  { name: 'Ateş başı odunları', at: [1780, -984], r: 72 },
  { name: 'Ateş başı kütüğü ve sepeti', x: [1400, 1472], y: [-1432, -1304] },
  // The pavilion. Between the barbecue and the counter the passage stays open.
  { name: 'Mangal', x: [1080, 1260], y: [-144, -22] },
  { name: 'Mutfak tezgâhı', x: [1332, 1608], y: [-132, -18] },
  { name: 'Çardak bankı, ev yanı', x: [1576, 1884], y: [-128, -18] },
  { name: 'Çardak bankı, duvar yanı', x: [1774, 1884], y: [-362, -18] },
  { name: 'Yemek masası ve sandalyeleri', x: [1624, 1822], y: [-330, -80] },
  { name: 'Baş sandalyesi', x: [1712, 1794], y: [-388, -292] },
  { name: 'Çardak direği, ön sol', at: [1398, -362], r: 30 },
  { name: 'Çardak direği, ön sağ', at: [1864, -362], r: 30 },
  // The garage. Its car moves, src/araba.ts says where it stands.
  { name: 'Süpürgeler', x: [-680, -666], y: [290, 352] },
  { name: 'Yıkama rafı', x: [-680, -662], y: [352, 504] },
  { name: 'Yıkama kovaları', x: [-680, -646], y: [504, 600] },
  { name: 'Hortum makarası', x: [-680, -650], y: [772, 812] },
  { name: 'Elektrik süpürgesi', x: [-680, -626], y: [812, 864] },
  { name: 'Yıkama makinesi', x: [-680, -634], y: [864, 928] },
  { name: 'Kepenk rayı, sol', x: [-680, -642], y: [908, 948] },
  { name: 'Kepenk rayı, sağ', x: [-320, -294], y: [908, 948] },
  { name: 'Kış lastikleri', x: [-294, -128], y: [902, 932] },
  { name: 'Yangın tüpü', x: [-148, -120], y: [820, 868] },
  { name: 'Sağ tezgâh', x: [-210, -160], y: [250, 664] },
  { name: 'Mengene', x: [-220, -208], y: [596, 652] },
  { name: 'Arka tezgâh', x: [-680, -160], y: [250, 260] },
  { name: 'Tabure', at: [-210, 454], r: 36 },
  ...[1107, 1275, 1582].map((x): Disc => ({ name: 'Ağaç', at: [x, 1589], r: 116 })),
  ...[175.5, 369.5].flatMap((x) =>
    [1316, 1451, 1586].map((y): Disc => ({ name: 'Yol lambası', at: [x, y], r: 18 })),
  ),
  ...[128, 414].map((x): Disc => ({ name: 'Basamakların yanındaki lamba', at: [x, 1181], r: 18 })),
]
// Round steps up to the rim of the hot tub, open toward the road and closed on both sides by
// a rail: the radii between the treads from the top down, and the height of each tread.
export const stairs = {
  at: [-670, -1518],
  half: Math.PI / 6,
  r: [132, 146, 178, 210],
  z: [18, -3, -25],
}
const bounds = (area: Box | Disc): Box =>
  'at' in area
    ? {
        name: area.name,
        x: [area.at[0] - area.r, area.at[0] + area.r],
        y: [area.at[1] - area.r, area.at[1] + area.r],
      }
    : area
export const ROWS = 980
const LAYER = COLUMNS * ROWS,
  NONE = -2000
const cells = function* (area: Box | Disc) {
  const { x, y } = bounds(area)
  for (let j = Math.ceil((y[0] - NORTH) / 4); j * 4 + NORTH <= y[1]; j++)
    for (let i = Math.ceil((x[0] - WEST) / 4); i * 4 + WEST <= x[1]; i++) {
      if ('at' in area && Math.hypot(i * 4 + WEST - area.at[0], j * 4 + NORTH - area.at[1]) > area.r)
        continue
      const cell = i + j * COLUMNS
      yield [cell, cell + LAYER, cell + 2 * LAYER]
    }
}
// walk.bin: three layers of 600 rows with 720 columns from X -1000 and Y -800.
const OLD = { x: -1000, y: -800, columns: 720, rows: 600 },
  FLAT = OLD.columns * OLD.rows
const back = (knots: Knots): Knots => knots.map(([a, b]) => [b, a])
// Lays the old grid out again. Outside, every place comes from the side of the house it
// belongs to. Inside, each room is read through its own knots.
function spread(source: Int16Array) {
  const grid = new Int16Array(3 * LAYER).fill(NONE)
  const copy = (cell: number, x: number, y: number, low: number, high: number) => {
    const i = Math.round((x - OLD.x) / 4),
      j = Math.round((y - OLD.y) / 4)
    if (i < 0 || j < 0 || i >= OLD.columns || j >= OLD.rows) return
    for (let from = i + j * OLD.columns, to = cell; from < 3 * FLAT; from += FLAT) {
      const h = source[from]
      if (h < low || h >= high) continue
      while (to < 3 * LAYER && grid[to] !== NONE) to += LAYER
      if (to < 3 * LAYER) grid[to] = h
    }
  }
  const [sideX, frontX, rearX, leftY, rightY, middleY] = [
    [[0, 100]] as Knots,
    ...[front, rear, left, right, middle].map(back),
  ]
  for (let j = 0; j < ROWS; j++) {
    const y = NORTH + j * 4,
      [atLeft, atRight, between] = [bend(leftY, y), bend(rightY, y), bend(middleY, y)]
    for (let i = 0; i < COLUMNS; i++) {
      const x = WEST + i * 4,
        cell = i + j * COLUMNS
      if (x >= 1100) copy(cell, x - 100, atRight, NONE + 1, 220)
      else if (x < -100) {
        // Below the garage the two sides blend. The garage itself keeps its size.
        const was = bend(sideX, x),
          k = Math.max(0, Math.min(1, (was + 640) / 640)),
          blend = atLeft + (between - atLeft) * k * k * (3 - 2 * k)
        copy(cell, was, y >= 113 ? y - 100 : Math.min(12, blend), NONE + 1, 220)
      } else if (y >= 950) {
        // The porch and the bushes changed places.
        const swap = y < 1166 && x >= 100 && x < 740 ? (x < 440 ? -ENTRY : ENTRY) : 0
        copy(cell, bend(frontX, x + swap), y - 100, NONE + 1, 220)
      } else if (y < -100) copy(cell, bend(rearX, x), y + 100, NONE + 1, 220)
    }
  }
  // The lower stairs stand further to the left than in the old grid, the stairs to the attic do
  // not. Heights up to the first floor belong to the lower ones: how far each part moves, which
  // heights it holds, and the old x it starts at. The laundry corner made room for them.
  const parts: Record<string, [number, number, number, number][]> = {
    'Merdiven, giriş': [[STAIR, -20, 220, 0]],
    'Merdiven, üst kat': [
      [STAIR, 220, 306.5, 345],
      [0, 306.5, 470, 0],
    ],
    'Üst kat holü, ön': [],
  }
  for (const room of rooms) {
    const [X, Y] = [back(room.X), back(room.Y)],
      edge = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v)),
      span = (knots: Knots, [a, b]: [number, number], low: number, high: number) => [
        edge(a < -1e4 ? low : bend(knots, a), low, high),
        edge(b > 1e4 ? high : bend(knots, b), low, high),
      ],
      [x0, x1] = span(room.X, room.x, -100, 1100),
      [y0, y1] = span(room.Y, room.y, -100, 950)
    for (const [dx, low, high, from] of parts[room.name] ?? [[0, ...room.z, -1e5]])
      for (let j = Math.ceil((y0 - NORTH) / 4); j * 4 + NORTH < y1; j++)
        for (let i = Math.ceil((x0 + dx - WEST) / 4); i * 4 + WEST < x1 + dx; i++) {
          const x = bend(X, i * 4 + WEST - dx),
            y = bend(Y, j * 4 + NORTH)
          // Where outlines overlap, the first room in the list has it.
          if (x >= from && roomAt(x, y, room.z[0]) === room) copy(i + j * COLUMNS, x, y, low, high)
        }
  }
  return grid
}
export function patch(source: Int16Array) {
  if (source.length !== 3 * FLAT) throw new Error('Yürüyüş verisi okunamadı.')
  const grid = spread(source)
  const lay = (area: Patch) => {
    for (const layers of cells(area)) {
      const level = layers.find((k) => grid[k] !== NONE && Math.abs(grid[k] - area.z) < 22.5)
      if (level !== undefined) {
        if (area.over) grid[level] = area.z
        continue
      }
      const empty = layers.find((k) => grid[k] === NONE)
      if (empty === undefined) throw new Error('Yürüyüş yaması yerleşmedi. ' + area.name)
      grid[empty] = area.z
    }
  }
  for (const area of rebuilt)
    for (const layers of cells(area))
      for (const k of layers) if (Math.abs(grid[k] - area.z) < 22.5) grid[k] = NONE
  for (const area of [...ground, ...patches]) lay(area)
  for (const area of blocks)
    for (const layers of cells(area)) for (const k of layers) if (grid[k] < 0) grid[k] = NONE
  for (const area of furniture) {
    const wide: Box | Disc =
      'at' in area
        ? { ...area, r: area.r + ROOM }
        : {
            ...area,
            x: [area.x[0] - ROOM, area.x[1] + ROOM],
            y: [area.y[0] - ROOM, area.y[1] + ROOM],
          }
    for (const layers of cells(wide))
      for (const k of layers) if (Math.abs(grid[k] - (area.z ?? 0)) < 22.5) grid[k] = NONE
  }
  const { at, half, r, z } = stairs
  for (const layers of cells({ name: '', at: [at[0], at[1]], r: r[3] + 16 })) {
    const cell = layers[0],
      dx = (cell % COLUMNS) * 4 + WEST - at[0],
      dy = Math.floor(cell / COLUMNS) * 4 + NORTH - at[1],
      // How far the cell lies outside the nearer rail.
      side = Math.abs(dx) * Math.cos(half) - dy * Math.sin(half)
    const step = r.findIndex((v) => Math.hypot(dx, dy) <= v)
    if (dy < 0 || side > 21 || (step < 0 && side < -14)) continue
    for (const k of layers) grid[k] = NONE
    if (step > 0 && side < -14) grid[cell] = z[step - 1]
  }
  return grid
}
