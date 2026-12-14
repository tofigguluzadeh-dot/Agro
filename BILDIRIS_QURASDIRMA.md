# Android bildirişi (Firebase) – bir dəfəlik quraşdırma

Tətbiq bağlı olanda belə telefonun bildiriş panelində AgroPulse adı və yarpaq işarəsi ilə bildiriş görünməsi üçün Google-un pulsuz **Firebase** xidməti lazımdır. Bunsuz kod hazırdır, amma bildiriş gəlməz.

## 1. Firebase layihəsi
1. https://console.firebase.google.com → Google hesabınızla daxil olun → **Add project** (Layihə əlavə et).
2. Ad: `AgroPulse`. Google Analytics soruşsa **söndürün** → Create project.

## 2. Android tətbiqini əlavə edin
1. Layihənin ana səhifəsində **Android** işarəsinə (robot) basın.
2. **Android package name:** `az.agropulse.app` (dəqiq belə). Qalanını boş qoyun → **Register app**.
3. **Download google-services.json** düyməsi ilə faylı yükləyin. Sonrakı addımlarda (Next…) heç nə etməyin, **Continue to console** deyin.

## 3. Faylı layihəyə qoyun
1. `google-services.json` faylını masaüstündəki `Agro` reposunun `android/app/` qovluğuna (GitHub → Add file → Upload files) kopyalayın (`build.gradle` faylının yanına).
2. `web/fcm.json` faylını Notepad ilə açın, `false` sözünü `true` edin: `{"on":true}` → saxlayın.
   (Bu olanda tətbiq ilk girişdə bildiriş icazəsi istəyir.)
3. GitHub-da **Commit changes** basın.

## 4. Server tərəfi (Supabase)
1. Firebase → ⚙ **Project settings** → **Service accounts** → **Generate new private key** → Generate. Bir `.json` fayl yüklənəcək. **Gizli saxlayın**, heç kimə göndərməyin.
2. Supabase → **Edge Functions** → **Secrets** → yeni secret: ad `FCM_SERVICE_ACCOUNT`, dəyər: həmin json faylın **bütün məzmunu** (Notepad-da açıb hamısını kopyalayın).
3. Edge Functions → `push-notify` → kodu yeni `push-notify.ts` ilə əvəz edin → **Deploy** (Verify JWT = OFF qalır).

## 5. Yeni APK
1. GitHub → Actions → **Android (APK + AAB)** → Run workflow.
2. Bitəndə **AgroPulse-android** yükləyin. **Köhnə tətbiqi telefondan silin** (hər yığılmada debug imza dəyişir, üstünə quraşdırmaq olmur), yenisini quraşdırın.
3. Daxil olun → icazə sorğusunda **İcazə ver** → Ayarlar → Bildirişlər → **Test**.

## Qeydlər
- Bildirişin ikonu Android qaydasına görə təkrəngli (yarpaq) olur; yaşıl fonda ağ yarpaq kimi görünür. Rəngli loqo yalnız tətbiq ikonunda olur (bütün proqramlarda belədir).
- Bildiriş ən çox ~10 dəqiqə gec gəlir (server hər 10 dəqiqədən bir yoxlayır).
- Bu hissə real telefonda və real Firebase ilə burada sınanmayıb. Kod saxta mühitdə yoxlanıb.
