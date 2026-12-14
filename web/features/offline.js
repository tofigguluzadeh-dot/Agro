// Oflayn növbə: internet olmayanda müşahidə cihazda saxlanır, internet gələndə avtomatik göndərilir
export default function(CX){
 const key=()=>"aqro_outbox_"+(CX.me?.id||"x");let running=false;
 const get=()=>{try{return JSON.parse(localStorage.getItem(key())||"[]")}catch(e){return[]}},set=a=>{try{localStorage.setItem(key(),JSON.stringify(a))}catch(e){}};
 const isNet=er=>!navigator.onLine||/failed to fetch|networkerror|load failed|network request failed|fetch/i.test(String(er?.message||er));
 let runner=null;
 async function flush(){if(running||!runner||!CX.me||!navigator.onLine)return;const Q=get();if(!Q.length)return;running=true;let ok=0,fail=[];
  for(const job of Q){try{await runner(job);ok++}catch(er){if(isNet(er)){fail.push(job);break}fail.push({...job,err:String(er.message||er)})}}
  const rest=fail.concat(Q.slice(ok+fail.length));set(rest);running=false;
  if(ok){await CX.load();CX.draw();CX.note(`${ok} oflayn qeyd göndərildi.`)}const bad=rest.filter(j=>j.err);if(bad.length)CX.note(`${bad.length} oflayn qeyd göndərilmədi: ${bad[0].err}`,1);badge()}
 function badge(){let b=document.getElementById("offb");const n=get().length;if(!n){b?.remove();return}if(!b){b=document.createElement("button");b.id="offb";b.type="button";b.className="btn s sm";document.getElementById("u")?.prepend(b)}b.textContent="⏳ "+n+" gözləyir"}
 return{id:"_o",label:"",
  i18n:{"Oflayn qeyd cihazda saxlanıldı. İnternet gələndə avtomatik göndəriləcək.":["Offline entry saved on this device. It will be sent automatically when you are online.","Офлайн-запись сохранена на устройстве. Она отправится автоматически при появлении интернета.","Çevrimdışı kayıt cihazda saklandı. İnternet gelince otomatik gönderilecek."],"gözləyir":["pending","ожидает","bekliyor"]},
  setRunner(fn){runner=fn},add(job){const Q=get();Q.push({...job,queued_at:Date.now()});set(Q);badge()},count:()=>get().length,isNet,flush,
  after(){badge();flush()},
  click(d,e){if(e.target.id=="offb"){if(!navigator.onLine)CX.note("İnternet yoxdur.",1);else flush();return true}return false}}}
