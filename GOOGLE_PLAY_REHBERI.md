# 🎮 Şeker Hırsızı - Google Play Yükleme Rehberi

## 📋 Ön Gereksinimler

1. **Android Studio** yüklü olmalı
   - İndir: https://developer.android.com/studio
   
2. **Google Play Developer Hesabı**
   - Kayıt: https://play.google.com/console
   - Tek seferlik ücret: $25 USD

---

## 🔧 Adım 1: Android Studio'da Projeyi Aç

```bash
cd C:\Users\kerem\.gemini\antigravity\scratch\candy-thief-game
npx cap open android
```

Bu komut Android Studio'yu açacak.

---

## 🎨 Adım 2: Uygulama İkonunu Ayarla

1. Android Studio'da: **File → New → Image Asset**
2. "Foreground Layer" sekmesinde `icon.png` dosyasını seç
3. **Next → Finish**

---

## 📦 Adım 3: APK/AAB Oluştur

### Release AAB (Google Play için önerilen):

1. **Build → Generate Signed Bundle / APK**
2. **Android App Bundle** seç → Next
3. **Create new keystore** (ilk seferde):
   - Key store path: `release-key.jks`
   - Password: güçlü bir şifre belirle
   - Alias: `candy-thief`
   - Diğer alanları doldur
4. **Next → Release → Finish**

AAB dosyası: `android/app/release/app-release.aab`

---

## 🚀 Adım 4: Google Play Console'a Yükle

1. https://play.google.com/console adresine git
2. **Uygulama oluştur** → "Şeker Hırsızı"
3. Sol menüden **Production → Create new release**
4. AAB dosyasını yükle
5. Gerekli bilgileri doldur:
   - Uygulama açıklaması
   - Ekran görüntüleri (en az 2 adet)
   - İkon (512x512)
   - Kategoriler: Oyunlar → Gündelik
   - İçerik derecelendirmesi

---

## 📝 Uygulama Açıklaması (Hazır)

### Kısa Açıklama (80 karakter):
```
Teyze uyurken şekerleri çal! Yakalanma! 🍬👵
```

### Tam Açıklama:
```
🍬 ŞEKER HIRSIZI - Eğlenceli Mobil Oyun! 🍬

Teyze sandalyesinde uyukluyor... Bu senin şans! 

Arkasını döndüğünde şekerleri topla ama dikkatli ol! 
Teyze aniden dönüp seni yakalayabilir!

🎮 NASIL OYNANIR:
• Teyze uyurken (💤) şekerlere dokun
• Her şekeri yemek için birden fazla dokunuş gerekebilir
• Teyze bakarken (👀) dokunursan YAKALANIRSIN!

🍭 5 ÇEŞİT TATLI:
• Şeker - 1 dokunuş = 1 puan
• Lolipop - 3 dokunuş = 5 puan  
• Çikolata - 5 dokunuş = 10 puan
• Cupcake - 7 dokunuş = 20 puan
• Pasta - 10 dokunuş = 50 puan

⚡ POWER-UP'LAR:
• Hız - Daha hızlı ye!
• Kalkan - Yakalanmazsın!
• Dondur - Teyzeyi dondur!
• 2x Puan - Çift puan kazan!

📊 8 ZORLUK SEVİYESİ
Teyze her seviyede daha dikkatli oluyor!

Hadi, kaç şeker çalabilirsin? 🏆
```

---

## 📸 Ekran Görüntüsü Gereksinimleri

- **Telefon**: En az 2 adet, 16:9 veya 9:16 oran
- **Tablet**: 7 inç ve 10 inç için önerilir
- Feature Graphic: 1024x500 px

---

## ⚠️ Önemli Notlar

1. **Keystore dosyasını KAYBET!** Yedekle ve şifreleri not et.
2. İlk inceleme 3-7 gün sürebilir.
3. Uygulama içerik politikalarına uygun olmalı.
4. Reklam ekleyeceksen AdMob entegrasyonu gerekli.

---

## 💰 Gelir Modeli Önerileri

1. **Reklamlar**: AdMob ile banner/interstitial reklamlar
2. **Uygulama içi satın alma**: Ekstra canlar, özel power-up'lar
3. **Premium versiyon**: Reklamsız sürüm

---

## 🔄 Güncelleme Yapmak İçin

```bash
# Değişiklikleri yaptıktan sonra:
Copy-Item index.html,style.css,game.js,*.png -Destination www/ -Force
npx cap sync android
npx cap open android
# Android Studio'da Build → Generate Signed Bundle
```

---

İyi şanslar! 🎉
