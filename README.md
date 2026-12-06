# Taktik Tahtası

**Canlı bağlantı: [https://taktik-tahtasi.netlify.app](https://taktik-tahtasi.netlify.app)**

Futbol taktiklerini sahada kuran, adlandırıp kaydeden ve iki taktiği ölçülerle karşılaştıran küçük bir web uygulaması. Yapay zeka destekli web geliştirme dersi proje ödevi için hazırlandı.

Hazırlayan: Kutluk Hakan Taşkın

![Tahta](docs/ekran-goruntusu.png)

![Karşılaştırma](docs/karsilastirma.png)

## Ne yapar

- 68 x 105 m ölçülerinde saha çizer; 11 oyuncu fare, parmak ya da klavye (ok tuşları, Shift ile 5 birim) ile sürüklenir.
- Yedi hazır formasyon: 4-4-2, 4-3-3, 4-2-3-1, 4-1-4-1, 3-5-2, 3-4-3, 5-3-2. Formasyon değişince oyuncular yeniden dizilir, numara ve adlar korunur.
- Her oyuncunun yanında pozisyon etiketi görünür (KL, SLB, STP, SĞB, DOS, OS, OOS, SLK, SĞK, FV); formasyona göre otomatik atanır, kapatılabilir.
- Görünüm: gündüz ve gece teması (ilk açılışta sistem ayarı), oyuncu şekli (forma ya da daire) ve forma rengi. Seçimler LocalStorage'da saklanır. Formasyon başlığı değişince rakamlar kayarak yenilenir.
- Oyunculara numara ve ad verilir; taktiğe ad ve kısa not yazılır.
- "Ok çiz" ile sahada boş bir yerden sürükleyerek koşu ve pres yönü okları çizilir; son ok silinir ya da hepsi temizlenir. Oklar taktikle birlikte kaydedilir.
- Taktikler adıyla kaydedilir, açılır, güncellenir ve silinir. Veriler LocalStorage'da durur; sayfa yenilense de kalır. Sunucu ya da hesap yoktur.
- Karşılaştır sekmesi iki taktiği aynı sahada üst üste ya da yan yana gösterir; yan yana görünümde oklar, formasyon, ok sayısı ve not da görünür. Savunma, orta saha ve hücum hattının kaleden uzaklığı, takım boyu, eni ve kompaktlık metre cinsinden hesaplanır. İki taktik aynı formasyondaysa oyuncuların yer değiştirmesi de gösterilir.
- İlk açılışta iki hazır kayıt ("Alçak blok", "Yüksek pres") bulunur; silinebilir.

## Ölçütler nasıl hesaplanır

Kaleci hariç tüm hesaplar saha oyuncuları üzerindendir. Hat uzaklığı, o roldeki oyuncuların kendi kale çizgisine ortalama uzaklığıdır. Takım boyu en önde ve en arkadaki oyuncu arasındaki, eni en soldaki ve en sağdaki oyuncu arasındaki mesafedir. Kompaktlık, oyuncuların kendi ağırlık merkezlerine ortalama uzaklığıdır (küçük değer daha sıkışık dizilim demektir). Bunlar tahtadaki konumlardan çıkan geometrik ölçülerdir; gerçek maç verisi içermez.

## Kullanılan teknolojiler

- React 19 (Vite ile)
- Tailwind CSS 4
- SVG ile saha çizimi, Pointer Events ile sürükleme
- LocalStorage (kütüphane yok)

## Kurulum

Node.js 18 ya da üstü gerekir.

```bash
npm install
npm run dev            # geliştirme sunucusu
npm run build          # dist/ klasörüne yayın derlemesi
npm run build:single   # tek dosyalık derleme (dist-single/index.html)
npm run lint
```

## Yayınlama

`npm run build` sonrası oluşan `dist/` klasörü Netlify, Vercel ya da GitHub Pages'e yüklenebilir. Bu proje Netlify üzerinde GitHub reposundan otomatik yayınlanır; `main` dalına her push yeni sürüm üretir.
Netlify için: Build command `npm run build`, Publish directory `dist`.

Canlı bağlantı: https://taktik-tahtasi.netlify.app

## Proje yapısı

```
src/
  App.jsx                  durum, kaydetme/açma/silme, ok çizimi ve sayfa düzeni
  useLocalStorage.js       LocalStorage kancası
  veri.js                  formasyonlar, dizilim, ölçütler, hazır kayıtlar
  components/
    Saha.jsx               SVG saha, sürüklenebilir oyuncular, oklar, forma çizimi
    Karsilastir.jsx        iki taktiğin karşılaştırması ve ölçüt tablosu
```

## Yapay zekanın kullanımı

Bu proje, Claude (Anthropic) yapay zeka asistanıyla birlikte geliştirildi. Fikir, kapsam, tasarım kararları ve yayın bana ait; kodun yazımını büyük ölçüde yapay zeka yaptı. Kim neyi yaptı, aşağıda ayrı ayrı yazılı.

**Benim yaptıklarım**
- Konuyu seçtim (futbol taktik tahtası) ve uygulamanın ne yapacağına, kimin için olduğuna karar verdim.
- Özellikleri ben belirledim: yedi formasyon, pozisyon etiketleri, ok çizimi, taktikleri adıyla kaydetme, iki taktiği karşılaştırma, gündüz/gece teması, oyuncu şekli ve forma rengi seçimi.
- Futbol bilgisini ben kattım: hangi formasyonların olacağı, pozisyon kısaltmaları, hat uzaklığı, takım boyu ve eni, kompaktlık gibi ölçütlerin antrenör için ne anlama geldiği.
- Tasarım yönünü verdim: ilk sürümde daha sıra dışı bir görünüm istedim; ölçüt grafiğini ve kahverengi arka planı beğenmeyip değiştirttim; formasyon animasyonunu ve görünüm ayarlarını ben seçtim.
- Her sürümü kendim açıp denedim, beğenmediğim yerler için geri bildirim verdim ve düzeltme istedim.
- GitHub hesabını ve depoyu açtım, Netlify'ı depoya bağladım ve canlıya alma iznini verdim.
- Projeyi teslime hazırladım: canlı bağlantıyı, README'yi ve yapay zeka kullanım beyanını gözden geçirip onayladım.

**Yapay zekanın yaptıkları**
- React bileşenlerini, SVG saha çizimini, sürükleme mantığını, taktik kaydetme ve karşılaştırma kodunu, ölçüt hesaplarını yazdı.
- Arayüzü uyguladı: tebeşir tahtası görünümü, gece teması, forma çizimi, ölçüt çubukları, formasyon animasyonu.
- Kodu tarayıcıda denedi (sürükleme, kaydetme, yenilemede verinin korunması, ok çizme, tema) ve çıkan hataları düzeltti.
- README taslağını ve yayın ayarlarının adımlarını hazırladı.

Kullanılan istemlerin bir örneği: "React ve Tailwind ile futbol sahası SVG'si çiz; oyuncuları Pointer Events ile sürüklenebilir yap, formasyon seçilince diz, taktikleri LocalStorage'a adıyla kaydet."

## Bilinen sınırlar

- Veri yalnızca kullanılan tarayıcıda durur; başka cihazla paylaşılmaz.
- Rakip takım yok; üst üste görünümde oklar gösterilmez (yan yana görünümde gösterilir).
- Pozisyon etiketleri formasyona göre atanır; oyuncu sahada başka bir yere taşınsa da etiketi değişmez.
- Dokunmatik ekranda saha üzerinde kaydırma kapalıdır (sürükleme için); sayfa saha dışından kaydırılır.
