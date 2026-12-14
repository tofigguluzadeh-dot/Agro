# AgroPulse — əkinçilik idarəetmə platforması

By Tofig Guluzadeh · tofig.guluzadeh@gmail.com

Bir mənbədən üç tətbiq yaranır: **veb sayt (PWA)**, **Android (APK / Play Market üçün AAB)** və **Windows proqramı (.exe)**. Hamısı GitHub-da yığılır, Netlify lazım deyil. Hamısı eyni Supabase bazasına qoşulur.

```
web/                  tətbiqin özü (index.html, app.js, features/, styles.css, ikonlar, sw.js)
android/              Android layihəsi (Capacitor)
electron/main.js      Windows proqramı
build/                Windows ikonu
capacitor.config.json Android ayarları (paket adı: az.agropulse.app)
.github/workflows/    GitHub-da avtomatik yığma: veb sayt, Android, Windows
```

---

## 1. Dəyişiklik etmək (GitHub saytından)

1. github.com → `Agro` reposu → `web` qovluğu → dəyişmək istədiyiniz fayl → ✏️ (**Edit**) → dəyişin → **Commit changes**.
2. Yeni fayl əlavə etmək üçün: `web` qovluğunda **Add file → Upload files** → faylları sürüşdürün → **Commit changes**.
3. Veb sayt 1–2 dəqiqəyə özü yenilənir. Android və Windows üçün aşağıdakı düymələri basın (3-cü və 4-cü bölmələr).

> Heç vaxt bu repoya `service_role` açarı, VAPID private key, `CRON_SECRET`, keystore (`.jks`) faylı və ya parol yazmayın. Repo **public**-dir, hər kəs görə bilər. Sirlər yalnız **Settings → Secrets** bölməsində və Supabase-də saxlanılır.

---

## 2. Veb sayt — GitHub Pages (bir dəfəlik quraşdırma)

1. Repo → **Settings** → sol menyuda **Pages**.
2. **Build and deployment → Source** → **GitHub Actions** seçin.
3. Repo → **Actions** → **Veb sayt (GitHub Pages)** → **Run workflow** → yaşıl **Run workflow**.
4. Bitəndə sayt bu ünvanda açılır: **https://tofigguluzadeh-dot.github.io/Agro/**

Sonra Supabase-də ünvanı dəyişin (yoxsa e-poçt təsdiqi və parol bərpası linkləri köhnə sayta gedər):

- supabase.com → AgroPulse layihəsi → **Authentication → URL Configuration**
- **Site URL**: `https://tofigguluzadeh-dot.github.io/Agro/`
- **Redirect URLs → Add URL**: `https://tofigguluzadeh-dot.github.io/Agro/**` → **Save**

> Öz domeninizi alsanız: **Settings → Pages → Custom domain** sahəsinə yazın, domen satıcısında GitHub-un göstərdiyi DNS qeydlərini əlavə edin, sonra Supabase-də ünvanı yenidən dəyişin.

---

## 3. Android tətbiqi

1. Repo → **Actions** → **Android (APK + AAB)** → **Run workflow**.
2. ~10 dəqiqə sonra iş yaşıl olanda onu açın, aşağıda **Artifacts → AgroPulse-android** yüklənir (zip).
3. İçində:
   - `app-debug.apk`: telefonda sınaq üçün. Hər yığılmada sınaq imzası dəyişir, ona görə köhnəsini silib yenisini quraşdırmaq lazımdır.
   - `app-release.apk`: imzalı, üstünə yenilənir (açar əlavə ediləndən sonra).
   - `app-release.aab`: Play Market-ə yüklənən fayl (açar əlavə ediləndən sonra).

### İmza açarı (keystore) — bir dəfə

Play Market imzalı `.aab` tələb edir. **Açar itərsə, tətbiqi Play Market-də yeniləmək mümkün olmur.** Onu 2 ayrı yerdə saxlayın (məs. kompüter + flaş kart / şəxsi bulud).

- **Köhnə açarınız varsa** (əvvəl `agropulse-android` reposu üçün yaratdığınız `.jks`), **onu istifadə edin**, yenisini yaratmayın.
- Yoxdursa, kompüterdə (Java quraşdırılıbsa) yaradın:
  ```
  keytool -genkey -v -keystore agropulse.jks -alias agropulse -keyalg RSA -keysize 2048 -validity 10000
  ```

Açarı GitHub-a sirr kimi əlavə edin:

1. Faylı mətnə çevirin. Windows PowerShell (faylın olduğu qovluqda):
   `[Convert]::ToBase64String([IO.File]::ReadAllBytes("agropulse.jks")) | Set-Clipboard`
2. Repo → **Settings → Secrets and variables → Actions → New repository secret**, 4 sirr:

   | Sirr (Name) | Dəyər (Secret) |
   |---|---|
   | `KEYSTORE_BASE64` | 1-ci addımda kopyalanan mətn |
   | `KEYSTORE_PASSWORD` | açar faylının parolu |
   | `KEY_ALIAS` | alias (məs. `agropulse`) |
   | `KEY_PASSWORD` | açarın parolu (adətən eyni) |

3. **Android (APK + AAB)** workflow-unu yenidən işə salın.

### Bildirişlər (Android)

Android-də bildiriş Firebase (FCM) ilə gəlir. Quraşdırma: [`BILDIRIS_QURASDIRMA.md`](BILDIRIS_QURASDIRMA.md).

---

## 4. Windows proqramı

**Yükləmək (ən asan yol):** https://github.com/tofigguluzadeh-dot/Agro/releases/latest → **Assets** → `AgroPulse-Setup-…exe`. Bu linki müştərilərə də göndərə bilərsiniz.

Quraşdırma: faylı açın → **Next** → qovluq seçin → **Install** → masaüstündə **AgroPulse** ikonu yaranır.

**Yeni versiya çıxarmaq:** `package.json`-da `"version"`-u artırın (məs. `1.1.1`) → repo → **Releases → Draft a new release → Choose a tag** → `v1.1.1` yazın → **Create new tag** → **Publish release**. ~10 dəqiqəyə yeni `.exe` (və Android APK) həmin release-ə özü əlavə olunur.

Sınaq üçün (release-siz): repo → **Actions** → **Windows (quraşdırıcı .exe)** → **Run workflow** → bitəndə **Artifacts → AgroPulse-windows**.

> Quraşdırıcı rəqəmsal sertifikatla imzalanmayıb. Windows ilk dəfə "Windows protected your PC" deyə bilər: **More info → Run anyway**.
>
> Windows proqramında telefon tipli push bildirişi gəlmir (proqram açıq olanda tətbiqdaxili bildirişlər görünür). Push üçün veb saytı Chrome/Edge-də açıb bildirişi orada aktiv edin.

---

## 5. Versiya və yeniləmə

| Nə dəyişdi | Nə etmək lazımdır |
|---|---|
| Sayt kodu (`web/`) | Veb sayt özü yenilənir. Android/Windows üçün workflow-u yenidən işə salın və yeni APK/EXE paylayın; Play Market üçün yeni AAB yükləyin. |
| Versiya nömrəsi | `package.json` → `"version"` (məs. `1.1.1`). Android `versionCode` hər yığılmada özü artır. |
| Hamısını birdən yığmaq | GitHub-da **Releases → Draft a new release → Choose a tag** → `v1.1.1` yazın → **Publish**. Android və Windows workflow-ları özü başlayır. |

> Android və Windows tətbiqlərində sayt faylları tətbiqin **içindədir**. Ona görə `web/` dəyişəndə istifadəçilərin yeni versiyanı alması üçün yeni APK/AAB/EXE lazımdır. Veb sayt isə dərhal yenilənir.

---

## 6. Netlify-dan tam ayrılmaq

GitHub Pages saytı işləyəndən və Supabase ünvanını dəyişəndən sonra:

1. netlify.com → `agro-pulse-az` saytı → **Site configuration → General → Danger zone → Delete this site**.
2. Köhnə ünvanda telefona bildiriş açmış istifadəçilər yeni saytda bildirişi yenidən aktiv etməlidir (Ayarlar → Bildirişlər).
