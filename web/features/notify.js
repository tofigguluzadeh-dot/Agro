// Bildiriş mərkəzi: qalıq azlığı, kritik risk, hava (don/yağış/xəstəlik), tapşırıq, servis, lisenziya
export default function(CX){
 const {esc,f2,fmt,today}=CX;let WXA=null,wxBusy=false,open=false;

 const VAPID="BEv4ihYMKamQ8lqBPxZzBzSjTG3s5Ts1r7Tt93AxT6zB51o_TQFHiWMbAj7TONQFo2OGVBsX72uRNrc2v2dZBGU";let PS=null;
 const b64=s=>{const p="=".repeat((4-s.length%4)%4),r=(s+p).replace(/-/g,"+").replace(/_/g,"/"),a=atob(r);return Uint8Array.from([...a].map(c=>c.charCodeAt(0)))};
 // Android tətbiqi (Capacitor): brauzer push-u yoxdur, FCM istifadə olunur
 const NP=()=>window.Capacitor?.Plugins?.PushNotifications;
 const native=()=>{try{return !!(window.Capacitor&&(Capacitor.isNativePlatform?Capacitor.isNativePlatform():Capacitor.getPlatform&&Capacitor.getPlatform()!="web")&&NP())}catch(e){return false}};
 let NPERM="prompt",nwired=false;const NREG="ap_nreg",NASK="ap_nask";
 const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 const nTok=()=>lsg("ap_ntok");
 function nWire(){if(nwired)return;nwired=true;const P=NP();
  P.addListener("registration",async t=>{lss("ap_ntok",t.value);try{await CX.q(CX.SB.rpc("push_subscribe",{p_endpoint:"fcm:"+t.value,p_p256dh:"fcm",p_auth:"fcm",p_org:CX.ORG?.id||null,p_ua:navigator.userAgent}));PS={endpoint:"fcm:"+t.value,native:1}}catch(e){}if(open)render()});
  P.addListener("registrationError",e=>CX.note("Bildiriş qeydiyyatı alınmadı: "+(e?.error||""),1));
  P.addListener("pushNotificationActionPerformed",a=>{try{const n=JSON.parse(a.notification?.data?.nav||"{}");window.dispatchEvent(new CustomEvent("aqro-nav",{detail:n}))}catch(e){}})}
 async function nChan(){try{await NP().createChannel({id:"agropulse",name:"AgroPulse",description:"Xəbərdarlıqlar və tapşırıqlar",importance:4,visibility:1,vibration:true})}catch(e){}}
 async function nReg(){nWire();await nChan();await NP().register()}
 async function nOn(){nWire();try{let p=await NP().checkPermissions();if(p.receive!="granted")p=await NP().requestPermissions();NPERM=p.receive;
   if(p.receive!="granted"){render();return CX.note("Bildiriş icazəsi verilmədi. Telefonun ayarlarından AgroPulse üçün bildirişə icazə verin.",1)}
   await nReg();setOff(false);lss(NREG,"1");CX.note("Telefona bildiriş aktiv edildi.");render()}catch(e){CX.note("Bildiriş aktiv edilmədi: "+(e.message||e),1)}}
 async function nOff(){try{const t=nTok();if(t)await CX.SB.from("push_subscriptions").delete().eq("endpoint","fcm:"+t);try{await NP().unregister()}catch(e){}}catch(e){}PS=null;lss(NREG,null);setOff(true);CX.note("Telefona bildiriş söndürüldü.");render()}
 async function nLoad(){nWire();try{const p=await NP().checkPermissions();NPERM=p.receive}catch(e){}
  if(isOff())return;
  try{if(NPERM=="granted"&&lsg(NREG)=="1"){await nReg()}
   else if(NPERM!="denied"&&!lsg(NASK)){let on=false;try{on=(await(await fetch("fcm.json",{cache:"no-store"})).json()).on===true}catch(e){}
    if(on){lss(NASK,"1");await nOn()}}}catch(e){}
  if(open)render()}
 const pushOK=()=>native()||("serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window);
 const iosNoApp=()=>!native()&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(matchMedia("(display-mode: standalone)").matches||navigator.standalone);
 const subSave=async s=>{const j=s.toJSON();await CX.q(CX.SB.rpc("push_subscribe",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_org:CX.ORG?.id||null,p_ua:navigator.userAgent}))};
 // Bu cihazda əl ilə söndürülübsə yenidən avtomatik açma
 const OFFK="ap_push_off",isOff=()=>{try{return localStorage.getItem(OFFK)=="1"}catch(e){return false}},setOff=v=>{try{v?localStorage.setItem(OFFK,"1"):localStorage.removeItem(OFFK)}catch(e){}};
 function offer(){if(document.getElementById("psoffer"))return;try{if(sessionStorage.getItem("ap_pso"))return}catch(e){}
  const d=document.createElement("div");d.id="psoffer";d.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#0b2e13;color:#fff;border-radius:12px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14px";
  d.innerHTML='<span style="flex:1;min-width:180px">📱 Hesabınızda telefona bildiriş aktivdir. Bu cihazda da aktiv edək?</span><button id="pso1" style="background:#9be22b;color:#0b2e13;border:0;border-radius:8px;padding:8px 14px;font-weight:700">Aktiv et</button><button id="pso2" style="background:transparent;color:#fff;border:1px solid #fff6;border-radius:8px;padding:8px 12px">Sonra</button>';
  document.body.appendChild(d);
  d.querySelector("#pso1").onclick=async()=>{d.remove();await psOn()};
  d.querySelector("#pso2").onclick=()=>{try{sessionStorage.setItem("ap_pso","1")}catch(e){}d.remove()}}
 async function psLoad(){if(!pushOK())return;if(native())return nLoad();let want=false;
  try{const r=await navigator.serviceWorker.ready;PS=await r.pushManager.getSubscription();
   if(Notification.permission=="granted"&&!isOff()&&!iosNoApp()){if(!PS)PS=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});await subSave(PS)}
   else if(PS&&Notification.permission=="granted")subSave(PS).catch(()=>{});
   else if(Notification.permission=="default"&&!isOff()&&!iosNoApp()){const{data}=await CX.SB.from("push_subscriptions").select("id").limit(1);want=!!(data&&data.length)}
  }catch(e){PS=PS||null}
  if(open)render();if(want)offer()}
 async function psOn(){if(native())return nOn();if(Notification.permission=="denied")return CX.note("Bildiriş icazəsi bloklanıb. Brauzer/sayt ayarlarından icazə verin.",1);
  try{const p=await Notification.requestPermission();if(p!="granted")return CX.note("İcazə verilmədi.",1);const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});await subSave(s);PS=s;setOff(false);CX.note("Telefona bildiriş aktiv edildi.");render()}catch(e){CX.note("Aktiv etmək alınmadı: "+(e.message||e),1)}}
 async function psOff(){if(native())return nOff();try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){try{await CX.SB.from("push_subscriptions").delete().eq("endpoint",s.endpoint)}catch(e){}await s.unsubscribe()}}catch(e){}PS=null;setOff(true);CX.note("Telefona bildiriş söndürüldü.");render()}
 // Çıxışda bu cihazın abunəliyi hesabdan ayrılsın (başqa istifadəçiyə bildiriş getməsin); növbəti girişdə özü bərpa olunur
 async function beforeOut(){window.__psl=0;try{if(native()){const t=nTok();if(t)await CX.SB.from("push_subscriptions").delete().eq("endpoint","fcm:"+t);PS=null;return}if(!pushOK())return;const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s)await CX.SB.from("push_subscriptions").delete().eq("endpoint",s.endpoint);PS=null}catch(e){}}
 async function psTest(){try{const{data,error}=await CX.SB.functions.invoke("push-notify",{body:{type:"test"}});if(error)throw error;CX.note(data?.sent?"Test bildirişi göndərildi.":"Abunə tapılmadı və ya göndərilmədi.",!data?.sent)}catch(e){CX.note("Test alınmadı: "+(e.message||e),1)}}
 const key=()=>"aqro_seen_"+(CX.me?.id||"x"),seen=()=>{try{return JSON.parse(localStorage.getItem(key())||"{}")}catch(e){return{}}},mark=ids=>{const s=seen();ids.forEach(i=>s[i]=Date.now());const k=Object.keys(s);if(k.length>400)k.sort((a,b)=>s[a]-s[b]).slice(0,k.length-300).forEach(x=>delete s[x]);try{localStorage.setItem(key(),JSON.stringify(s))}catch(e){}};
 async function fetchWx(){if(CX.me?.is_super)return;if(wxBusy||WXA&&Date.now()-WXA.t<3*36e5)return;const f=CX.FL.find(x=>x.lat&&x.lng);if(!f||!navigator.onLine)return;wxBusy=true;
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${f.lat}&longitude=${f.lng}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&hourly=relative_humidity_2m&forecast_days=3&timezone=auto`);const j=await r.json();WXA={t:Date.now(),j,f:f.name};CX.refreshBell()}catch(e){WXA={t:Date.now()-2.5*36e5,j:null}}wxBusy=false}
 function wxAlerts(){const j=WXA?.j;if(!j?.daily)return[];const o=[],D=j.daily,dis=[];
  D.time.forEach((d,i)=>{const mn=D.temperature_2m_min[i],mx=D.temperature_2m_max[i],pr=D.precipitation_sum[i];
   if(mn!=null&&mn<=0)o.push({id:"wx-frost-"+d,sev:"high",title:"Don xəbərdarlığı",text:`${fmt(d)}: min ${f2(mn)}°C`,go:"w"});
   if(pr>=20)o.push({id:"wx-rain-"+d,sev:"mid",title:"Güclü yağış gözlənilir",text:`${fmt(d)}: ${f2(pr)} mm`,go:"w"});
   if(mx>=38)o.push({id:"wx-heat-"+d,sev:"mid",title:"İstilik xəbərdarlığı",text:`${fmt(d)}: maks ${f2(mx)}°C`,go:"w"});
   const hh=(j.hourly?.time||[]).map((t,k)=>[t,j.hourly.relative_humidity_2m[k]]).filter(x=>x[0].startsWith(d)&&x[1]>=90).length;
   if(hh>=8)dis.push(fmt(d)+" ("+hh+" saat)")})
  if(dis.length)o.push({id:"wx-dis-"+D.time[0],sev:"mid",title:"Göbələk xəstəlikləri riski",text:"Yüksək nəmlik (≥90%): "+dis.join(", ")+". Profilaktik müayinə tövsiyə olunur.",go:"w"});return o}
 function superAlerts(){const o=[],now=Date.now();
  (CX.SUP||[]).filter(x=>!x.reply).slice(0,20).forEach(x=>o.push({id:"sp-"+x.id,sev:"mid",title:"Yeni dəstək mesajı",text:((x.name||x.email||"")+": "+String(x.message||x.body||"").slice(0,70)).trim(),go:"x",act:{k:"sup",id:x.id}}));
  (CX.MO||[]).filter(m=>m.status=="error"||m.status=="failed"||(m.error&&m.status!="sent")).slice(0,10).forEach(m=>o.push({id:"ml-"+m.id,sev:"high",title:"Mail göndərilmədi",text:(m.to_email||"")+" · "+String(m.subject||"").slice(0,50),go:"y",act:{k:"mail",id:m.id}}));
  (CX.MO||[]).filter(m=>m.status=="pending"&&now-new Date(m.created_at)>36e5).slice(0,5).forEach(m=>o.push({id:"mp-"+m.id,sev:"mid",title:"Mail gözləyir (1 saatdan çox)",text:(m.to_email||"")+" · "+String(m.subject||"").slice(0,50),go:"y",act:{k:"mail",id:m.id}}));
  (CX.ORGS||[]).filter(g=>g.valid_until).forEach(g=>{const d=Math.round((new Date(g.valid_until)-new Date(today()))/864e5);if(d<=14)o.push({id:"lic-"+g.id+"-"+g.valid_until,sev:d<=3?"high":"mid",title:d<0?"Lisenziya bitib":"Lisenziya bitir",text:g.name+" · "+fmt(g.valid_until),go:"a",act:{k:"org",id:g.id}})});
  const rank={high:0,mid:1,low:2};return o.sort((a,b)=>rank[a.sev]-rank[b.sev])}
 // Bildiriş növləri (yalnız bildiriş mərkəzində göstərmə; ayarlar bölməsindən idarə olunur)
 const CATS=[["wx","Hava xəbərdarlıqları"],["st","Stok qalığı"],["ob","Müşahidə və risklər"],["tk","Tapşırıqlar"],["mc","Texnika servisi"],["lic","Lisenziya"]];
 const cat=id=>{const p=String(id).split("-")[0];return CATS.some(c=>c[0]==p)?p:p=="mi"?"ob":"x"};
 const mkey=()=>"aqro_nfm_"+(CX.me?.id||"x"),muted=()=>{try{return JSON.parse(localStorage.getItem(mkey())||"[]")}catch(e){return[]}},setMuted=a=>{try{localStorage.setItem(mkey(),JSON.stringify(a))}catch(e){}};
 const pushState=()=>({ok:pushOK(),ios:iosNoApp(),on:!!PS,perm:native()?(NPERM=="denied"?"denied":"default"):("Notification"in window?Notification.permission:"denied"),off:isOff()});
 function compute(){const out=[],now=Date.now(),adm=CX.isAdmin();if(CX.me?.is_super)return superAlerts();
  if(CX.ORG?.modules?.stock!==false)CX.bal().forEach(b=>{if(b.i.min_qty>0&&b.q<=b.i.min_qty)out.push({id:"st-"+b.i.id+"-"+Math.round(b.q),sev:b.q<=0?"high":"mid",title:"Qalıq azdır",text:`${b.i.name}: ${f2(b.q)} ${b.i.unit} (min ${f2(b.i.min_qty)})`,go:"s",act:{k:"item",id:b.i.id}})});
  CX.OB.filter(o=>now-new Date(o.obs_date)<7*864e5).forEach(o=>(o.observation_threats||[]).filter(t=>t.level=="Güclü").forEach(t=>out.push({id:"ob-"+o.id+"-"+t.id,sev:"high",title:"Güclü risk",text:`${CX.fnm(o.field_id)}: ${t.name} (${fmt(o.obs_date)})`,go:"j",act:{k:"obs",id:o.id}})));
  if(CX.OB.length){const miss=CX.FL.filter(f=>{const l=CX.OB.find(o=>o.field_id==f.id);return!l||now-new Date(l.obs_date)>7*864e5});miss.slice(0,3).forEach(f=>out.push({id:"mi-"+f.id+"-"+today(),sev:"low",title:"7 gündür müşahidə yoxdur",text:f.name,go:"j",act:{k:"newobs",id:f.id}}));if(miss.length>3)out.push({id:"mi-more-"+today(),sev:"low",title:"Müşahidəsiz sahələr",text:`${CX.T("daha")} ${miss.length-3} ${CX.T("sahə")}`,go:"j"})}
  if(CX.ORG?.valid_until&&(adm||CX.me?.is_super)){const d=Math.round((new Date(CX.ORG.valid_until)-new Date(today()))/864e5);if(d<=14)out.push({id:"lic-"+CX.ORG.valid_until,sev:d<=3?"high":"mid",title:d<0?"Lisenziya bitib":"Lisenziya bitir",text:`${fmt(CX.ORG.valid_until)}`,go:"a"})}
  const MKF={k:"tasks",q:"machines"};CX.feats().forEach(ft=>{if(ft.alerts&&(!MKF[ft.id]||CX.modOn(MKF[ft.id])))try{out.push(...ft.alerts())}catch(e){}});if(CX.modOn("weather"))out.push(...wxAlerts());
  const rank={high:0,mid:1,low:2},mu=muted();return out.filter(a=>!mu.includes(cat(a.id))).sort((a,b)=>rank[a.sev]-rank[b.sev])}
 const ico={high:"🔴",mid:"🟠",low:"🔵"};
 function render(){document.getElementById("nfp")?.remove();if(!open)return;const A=compute(),sn=seen(),el=document.createElement("div");el.id="nfp";
  const permBtn=!pushOK()?"":iosNoApp()?`<span class="mut" style="font-size:12px">iPhone-da əvvəl «Paylaş → Ana ekrana əlavə et», sonra buradan telefona bildirişi aktiv edin.</span>`:PS?"":`<button class="btn s sm" id="pson">📱 Telefona bildiriş aç</button>`;
  el.innerHTML=`<div class="nfh"><b>Bildirişlər</b><span>${A.length?`<button class="btn s sm" id="nfall">Hamısını oxunmuş et</button>`:""}<button class="btn s sm" id="nfx">✕</button></div>${A.length?A.map(a=>`<div class="nfi ${sn[a.id]?"rd":""}" data-nfgo="${a.go}" data-nfid="${esc(a.id)}"><i>${ico[a.sev]}</i><div><b>${esc(a.title)}</b><div>${esc(a.text)}</div></div></div>`).join(""):'<div class="empty">Yeni bildiriş yoxdur.</div>'}${permBtn?`<div class="nff">${permBtn}</div>`:""}`;
  document.body.appendChild(el);CX.trAll()}
 function update(){const b=document.getElementById("bell");if(!b||!CX.me)return;const sn=seen(),A=compute(),n=A.filter(a=>!sn[a.id]).length;b.dataset.n=n;b.classList.toggle("nb2",n>0);
  if(open)render();try{if("Notification"in window&&Notification.permission=="granted"){const hi=A.filter(a=>a.sev=="high"&&!sn[a.id]&&!sn["push-"+a.id]);hi.slice(0,3).forEach(a=>{new Notification("AgroPulse: "+a.title,{body:a.text,icon:"icon-192.png"})});mark(hi.slice(0,3).map(a=>"push-"+a.id))}}catch(e){}}
 return{id:"_n",label:"",
  i18n:{"📱 Telefona bildiriş aç":["📱 Enable phone notifications","📱 Включить уведомления на телефоне","📱 Telefon bildirimlerini aç"],"📱 Telefona bildiriş aktivdir":["📱 Phone notifications are on","📱 Уведомления на телефоне включены","📱 Telefon bildirimleri açık"],"Söndür":["Turn off","Выключить","Kapat"],"Test":["Test","Тест","Test"],"Telefona bildiriş aktiv edildi.":["Phone notifications enabled.","Уведомления на телефоне включены.","Telefon bildirimleri etkinleştirildi."],"Test bildirişi göndərildi.":["Test notification sent.","Тестовое уведомление отправлено.","Test bildirimi gönderildi."],"Telefona bildiriş söndürüldü.":["Phone notifications turned off.","Уведомления на телефоне выключены.","Telefon bildirimleri kapatıldı."],"Bildirişlər":["Notifications","Уведомления","Bildirimler"],"Hamısını oxunmuş et":["Mark all as read","Отметить все прочитанным","Tümünü okundu say"],"Yeni bildiriş yoxdur.":["No new notifications.","Новых уведомлений нет.","Yeni bildirim yok."],"WhatsApp-da paylaş":["Share on WhatsApp","Поделиться в WhatsApp","WhatsApp'ta paylaş"],"Brauzer bildirişlərini aç":["Enable browser notifications","Включить уведомления браузера","Tarayıcı bildirimlerini aç"],"Qalıq azdır":["Low stock","Низкий остаток","Stok azaldı"],"Güclü risk":["Severe risk","Сильный риск","Güçlü risk"],"7 gündür müşahidə yoxdur":["No monitoring for 7 days","7 дней без наблюдений","7 gündür gözlem yok"],"Müşahidəsiz sahələr":["Fields without monitoring","Поля без наблюдений","Gözlemsiz tarlalar"],"Lisenziya bitir":["License expiring","Лицензия истекает","Lisans bitiyor"],"Lisenziya bitib":["License expired","Лицензия истекла","Lisans bitti"],"Don xəbərdarlığı":["Frost warning","Предупреждение о заморозках","Don uyarısı"],"Güclü yağış gözlənilir":["Heavy rain expected","Ожидается сильный дождь","Şiddetli yağış bekleniyor"],"İstilik xəbərdarlığı":["Heat warning","Предупреждение о жаре","Sıcaklık uyarısı"],"Göbələk xəstəlikləri riski":["Fungal disease risk","Риск грибковых болезней","Mantar hastalığı riski"],"Gecikmiş tapşırıq":["Overdue task","Просроченная задача","Gecikmiş görev"],"Tapşırığın vaxtı yaxınlaşır":["Task due soon","Срок задачи близок","Görevin süresi yaklaşıyor"]},
  bell:()=>`<button type="button" class="ib" id="bell" title="Bildirişlər" aria-label="Bildirişlər"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg></button>`,
  update,fetchWx,beforeOut,api:{CATS,muted,setMuted,pushState,on:()=>psOn(),off:()=>psOff(),test:()=>psTest(),reload:()=>psLoad()},after(){fetchWx();update();if(!PS&&pushOK()&&!window.__psl){window.__psl=1;psLoad()}},
  click(d,e){const t=e.target;if(t.closest&&t.closest("#bell")){open=!open;render();fetchWx();return true}
   if(t.id=="nfx"){open=false;render();return true}if(t.id=="nfall"){mark(compute().map(a=>a.id));update();render();return true}
   if(t.id=="pson"){psOn();return true}if(t.id=="psoff"){psOff();return true}if(t.id=="pstest"){psTest();return true}
   const it=t.closest&&t.closest("[data-nfgo]");if(it){mark([it.dataset.nfid]);open=false;render();const al=compute().find(z=>z.id==it.dataset.nfid);CX.act(al?.act,it.dataset.nfgo);update();return true}
   if(open&&!(t.closest&&t.closest("#nfp"))){open=false;render()}return false}}}
