// Ayarlar: profil, dil, bildiriş ayarları, tətbiq
export default function(CX){
 const {esc}=CX,VER="1.0.9";
 const nf=()=>CX.feats().find(f=>f.id=="_n")?.api;
 const LN={az:"Azərbaycanca",en:"English",ru:"Русский",tr:"Türkçe"},lang=()=>localStorage.getItem("aqro_lang")||"az";
 const RL={admin:"Admin",agronomist:"Aqronom",fieldhead:"Sahə rəisi",observer:"Müşahidəçi",accountant:"Mühasib",storekeeper:"Anbardar"};
 const av=()=>{const m=CX.me||{};return`<i class="av" style="width:64px;height:64px;font-size:22px;flex:none">${m.avatar?`<img src="${esc(m.avatar)}" alt="">`:esc((m.full_name||m.email||"?")[0].toUpperCase())}</i>`};
 const row=(k,v)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #0001"><span class="mut">${k}</span><b style="text-align:right;word-break:break-word">${v}</b></div>`;
 function profile(){const m=CX.me||{},rl=m.is_super?"Super admin":(RL[CX.myRole()]||CX.myRole()||"");
  return`<div class="card"><h2>Profil</h2><div style="display:flex;gap:14px;align-items:center;margin-bottom:8px">${av()}<div><b style="font-size:17px">${esc(m.full_name||"")}</b><div class="mut">${esc(m.email||"")}</div></div></div>
  ${row("Telefon",esc(m.phone||"—"))}${row("Rol",esc(rl))}${m.is_super?row("Şirkət","AgroPulse"):CX.ORG?row("Şirkət",esc(CX.ORG.name||"")):""}
  <div class="row" style="margin-top:12px"><button class="btn" id="stprf">Profili redaktə et</button><button class="btn s" id="stpw">Şifrəni dəyiş</button><button class="btn s" id="stout">Çıxış</button></div>
  </div>`}

 try{window.__APVER=VER}catch(e){}
 function pwModal(){document.getElementById("pwo")?.remove();const o=document.createElement("div");o.id="pwo";o.style.cssText="position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:14px";
  o.innerHTML=`<form id="pwf" style="background:#fff;color:#08110b;border-radius:14px;padding:20px;width:min(420px,100%);max-height:92vh;overflow:auto"><h2 style="margin:0 0 12px">Şifrəni dəyiş</h2><label>Hazırkı şifrə<input type="password" name="cur" autocomplete="current-password" required></label><label>Yeni şifrə<input type="password" name="n1" autocomplete="new-password" minlength="8" required></label><label>Yeni şifrə (təkrar)<input type="password" name="n2" autocomplete="new-password" minlength="8" required></label><p class="mut" style="font-size:12px;margin:6px 0">Ən azı 8 simvol.</p><div id="pwm" class="msg err" style="display:none"></div><div class="row"><button class="btn" id="pwok">Yadda saxla</button><button type="button" class="btn s" id="pwcx">Bağla</button></div></form>`;
  document.body.appendChild(o);try{CX.trAll()}catch(e){}
  const msg=(m)=>{const x=o.querySelector("#pwm");x.textContent=CX.T?CX.T(m):m;x.style.display="block"};
  o.addEventListener("click",e=>{if(e.target===o||e.target.id=="pwcx")o.remove()});
  o.querySelector("#pwf").addEventListener("submit",async e=>{e.preventDefault();const f=e.target,cur=f.cur.value,n1=f.n1.value,n2=f.n2.value,b=o.querySelector("#pwok");
   if(n1.length<8)return msg("Yeni şifrə ən azı 8 simvol olmalıdır.");if(n1!==n2)return msg("Yeni şifrələr eyni deyil.");if(n1===cur)return msg("Yeni şifrə köhnəsindən fərqli olmalıdır.");
   b.disabled=true;try{
    const SB=CX.SB,r=await fetch(SB.supabaseUrl+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:SB.supabaseKey,"Content-Type":"application/json"},body:JSON.stringify({email:CX.me.email,password:cur})});
    if(!r.ok){b.disabled=false;return msg("Hazırkı şifrə səhvdir.")}
    const {error}=await SB.auth.updateUser({password:n1});if(error){b.disabled=false;return msg(error.message)}
    o.remove();CX.note("Şifrə dəyişdirildi.")}catch(er){b.disabled=false;msg("Şifrə dəyişmədi: "+(er.message||er))}})}
 function language(){return`<div class="card"><h2>Dil</h2><label>İnterfeys dili<select id="stlg">${Object.keys(LN).map(l=>`<option value="${l}" ${l==lang()?"selected":""}>${LN[l]}</option>`).join("")}</select></label></div>`}
 function notif(){const a=nf();if(!a)return"";const s=a.pushState(),mu=a.muted();let ph;
  if(!s.ok)ph=`<p class="mut">Bu brauzer telefona bildirişi dəstəkləmir.</p>`;
  else if(s.ios)ph=`<p class="mut">iPhone-da əvvəl Safari-də «Paylaş → Ana ekrana əlavə et» edin, sonra ana ekrandakı tətbiqdən bu səhifəni açın.</p>`;
  else if(s.perm=="denied")ph=`<p class="mut">Bildiriş icazəsi bloklanıb. Brauzer/sayt ayarlarından icazə verin.</p>`;
  else ph=`<div class="tgr"><span>📱 ${s.on?"Aktiv":"Deaktiv"}</span><label class="tg"><input type="checkbox" id="stpsw" ${s.on?"checked":""}><span></span></label></div>`;
  const cats=CX.me?.is_super?"":`<h3 style="margin:16px 0 6px;font-size:15px">Bildiriş mərkəzində göstər</h3>${a.CATS.map(c=>`<div class="tgr"><span>${c[1]}</span><label class="tg"><input type="checkbox" data-stc="${c[0]}" ${mu.includes(c[0])?"":"checked"}><span></span></label></div>`).join("")}`;
  return`<div class="card"><h2>Bildirişlər</h2>${ph}${cats}</div>`}
 const app=()=>`<div class="card"><h2>Tətbiq</h2>${row("Versiya",VER)}<div class="row" style="margin-top:12px"><button class="btn s" id="stref">Tətbiqi yenilə</button></div></div>`;
 return{id:"z",label:"Ayarlar",vis:()=>!!CX.me,
  open(){const a=nf();a&&a.reload&&a.reload().then(()=>{try{CX.draw()}catch(e){}})},
  i18n:{"Ayarlar":["Settings","Настройки","Ayarlar"],"Profil":["Profile","Профиль","Profil"],"Telefon":["Phone","Телефон","Telefon"],"Rol":["Role","Роль","Rol"],"Şirkət":["Company","Компания","Şirket"],"Profili redaktə et":["Edit profile","Редактировать профиль","Profili düzenle"],"Çıxış":["Log out","Выйти","Çıkış"],
  "Şəkil, ad, telefon və iki mərhələli giriş (2FA) profil pəncərəsindədir.":["Photo, name, phone and two-step login (2FA) are in the profile window.","Фото, имя, телефон и двухэтапный вход (2FA) находятся в окне профиля.","Fotoğraf, ad, telefon ve iki adımlı giriş (2FA) profil penceresindedir."],
  "Dil":["Language","Язык","Dil"],"İnterfeys dili":["Interface language","Язык интерфейса","Arayüz dili"],"Dil dəyişəndə səhifə yenilənir, olduğunuz bölmədə qalırsınız.":["The page reloads when you change the language; you stay in the same section.","Страница перезагрузится при смене языка, вы останетесь в том же разделе.","Dil değişince sayfa yenilenir, bulunduğunuz bölümde kalırsınız."],
  "Bildirişlər":["Notifications","Уведомления","Bildirimler"],"Bu brauzer telefona bildirişi dəstəkləmir.":["This browser does not support phone notifications.","Этот браузер не поддерживает push-уведомления.","Bu tarayıcı telefon bildirimlerini desteklemiyor."],
  "iPhone-da əvvəl Safari-də «Paylaş → Ana ekrana əlavə et» edin, sonra ana ekrandakı tətbiqdən bu səhifəni açın.":["On iPhone, first use Safari «Share → Add to Home Screen», then open this page from the home-screen app.","На iPhone сначала в Safari выберите «Поделиться → На экран «Домой»», затем откройте эту страницу из приложения.","iPhone'da önce Safari'de «Paylaş → Ana Ekrana Ekle» yapın, sonra ana ekrandaki uygulamadan bu sayfayı açın."],
  "Bildiriş icazəsi bloklanıb. Brauzer/sayt ayarlarından icazə verin.":["Notification permission is blocked. Allow it in browser/site settings.","Разрешение на уведомления заблокировано. Разрешите его в настройках браузера/сайта.","Bildirim izni engellenmiş. Tarayıcı/site ayarlarından izin verin."],
  "📱 Bu cihazda telefona bildiriş aktivdir":["📱 Phone notifications are on for this device","📱 Push-уведомления включены на этом устройстве","📱 Bu cihazda telefon bildirimi açık"],"📱 Bu cihazda telefona bildiriş söndürülüb":["📱 Phone notifications are off for this device","📱 Push-уведомления выключены на этом устройстве","📱 Bu cihazda telefon bildirimi kapalı"],
  "📱 Aktiv":["📱 Active","📱 Активно","📱 Etkin"],"📱 Deaktiv":["📱 Inactive","📱 Неактивно","📱 Devre dışı"],"Aktiv et":["Turn on","Включить","Aç"],"Söndür":["Turn off","Выключить","Kapat"],"Test":["Test","Тест","Test"],
  "İcazə bir dəfə verilir. Başqa cihazda daxil olanda həmin cihazda aktiv etməyi təklif edəcək.":["Permission is given once. When you sign in on another device it will offer to turn on there.","Разрешение даётся один раз. При входе на другом устройстве предложит включить и там.","İzin bir kez verilir. Başka cihazda giriş yapınca orada açmayı önerecek."],
  "Bildiriş mərkəzində göstər":["Show in notification center","Показывать в центре уведомлений","Bildirim merkezinde göster"],
  "Hava xəbərdarlıqları":["Weather alerts","Погодные предупреждения","Hava uyarıları"],"Stok qalığı":["Stock levels","Остатки склада","Stok miktarı"],"Müşahidə və risklər":["Observations and risks","Наблюдения и риски","Gözlem ve riskler"],"Tapşırıqlar":["Tasks","Задачи","Görevler"],"Texnika servisi":["Machinery service","Сервис техники","Makine servisi"],"Lisenziya":["License","Лицензия","Lisans"],
  "Bu seçim yalnız zəng ikonundakı siyahıya aiddir. Telefona gələn bildirişlər hələlik hamısını əhatə edir.":["This only affects the list under the bell icon. Phone notifications currently cover everything.","Это влияет только на список под значком колокольчика. Push-уведомления пока приходят по всем типам.","Bu seçim yalnızca zil simgesindeki listeyi etkiler. Telefon bildirimleri şimdilik hepsini kapsar."],
  "Tətbiq":["App","Приложение","Uygulama"],"Versiya":["Version","Версия","Sürüm"],"Tətbiqi yenilə":["Refresh app","Обновить приложение","Uygulamayı yenile"],
  "Yeni versiya görünmürsə basın: saxlanmış fayllar silinir və səhifə yenidən yüklənir. Giriş və bildiriş ayarları qalır.":["Press if the new version does not appear: cached files are cleared and the page reloads. Login and notification settings stay.","Нажмите, если новая версия не появилась: кэш очищается и страница перезагружается. Вход и настройки уведомлений сохраняются.","Yeni sürüm görünmüyorsa basın: önbellek silinir ve sayfa yeniden yüklenir. Giriş ve bildirim ayarları kalır."]},
  view:()=>`<div class="grid2" style="display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start">${profile()}<div style="display:grid;gap:14px">${language()}${app()}</div>${notif()}</div>`,
  async click(d,e){const t=e.target.closest&&e.target.closest("button");if(!t)return false;const a=nf();
   if(t.id=="stprf"){document.getElementById("prf")?.click();return true}
   if(t.id=="stpw"){pwModal();return true}
   if(t.id=="stout"){document.getElementById("out")?.click();return true}
   if(t.id=="stref"){try{const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)));const r=await navigator.serviceWorker?.getRegistration();r&&await r.update()}catch(er){}try{sessionStorage.setItem("aqro_tab","z")}catch(er){}location.reload();return true}
   return false},
  async change(e){const t=e.target,a=nf();
   if(t.id=="stpsw"&&a){t.disabled=true;if(t.checked)await a.on();else await a.off();CX.draw();return true}
   if(t.id=="stlg"){localStorage.setItem("aqro_lang",t.value);try{sessionStorage.setItem("aqro_tab","z")}catch(er){}location.reload();return true}
   if(t.dataset&&t.dataset.stc&&a){const m=a.muted().filter(x=>x!=t.dataset.stc);if(!t.checked)m.push(t.dataset.stc);a.setMuted(m);CX.refreshBell&&CX.refreshBell();return true}
   return false}}}
