/* Jewellery billing + staff management (loaded after the main app) */
const num=i=>Math.max(0,+((document.getElementById(i)||{}).value)||0);
function jcalc(q,pr,mk,mkt,gp,stv=0){const metal=q*pr,mkv=mkt=='p'?metal*mk/100:mkt=='g'?q*mk:mk,sub=metal+mkv+stv,gstv=sub*gp/100;return{mkv:r2(mkv),gstv:r2(gstv),amt:r2(sub+gstv)}}
function jx(x){if(!x||!x.mt)return'';return ' ['+x.mt+(x.pu?' '+x.pu:'')+(+x.mkv?' · ಮೇಕಿಂಗ್ '+fmt(x.mkv)+(x.mkt=='p'?' ('+x.mk+'%)':''):'')+(+x.stv?' · '+(x.stn||'ಕಲ್ಲು')+' '+x.stw+'ct '+fmt(x.stv):'')+(+x.gstp?' · GST '+x.gstp+'% '+fmt(x.gstv):'')+(x.by?' · 👤'+x.by:'')+']'}
calc=function(){const v=jcalc(num('q'),num('pr'),num('mk'),g('mkt'),num('gp'),num('stw')*num('str')).amt;$('#am').value=v||'';sumR()};
onQ=onP=calc;
const _cur=curItem;
curItem=function(){const o=_cur();if(!o)return o;const c=jcalc(num('q'),num('pr'),num('mk'),g('mkt'),num('gp'),num('stw')*num('str'));
 return Object.assign(o,{unit:o.qty?(JCT.includes(g('mt'))?'ct':'g'):'',stn:g('stn').trim(),stw:num('stw'),str:num('str'),stv:r2(num('stw')*num('str')),price:num('pr')||o.price,mt:g('mt'),pu:g('pu').trim(),mk:num('mk'),mkt:g('mkt'),mkv:c.mkv,gstp:num('gp'),gstv:c.gstv})};
const _fill=fillE;
fillE=function(){_fill();const x=byId(EDIT);if(!x)return;fillLists(x.mt);$('#stn').value=x.stn||'';$('#stw').value=x.stw||'';$('#str').value=x.str||'';$('#pu').value=x.pu||'';$('#mk').value=x.mk||'';$('#mkt').value=x.mkt||'p';$('#gp').value=x.gstp||''};

async function staffHash(shopId,name,pin){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(shopId+'|'+name.toLowerCase()+'|'+pin));return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
const staffList=()=>D.filter(x=>x.type=='staff'&&!x.del);
async function addStaff(){if(!premium())return toast(onlyMsg());const n=g('sn').trim(),p=g('sp');if(!n||!/^\d{6,8}$/.test(p))return toast('ಹೆಸರು ಮತ್ತು 6–8 ಅಂಕೆಯ PIN ಹಾಕಿ');
 if(staffList().some(s=>s.name.toLowerCase()==n.toLowerCase()))return toast('ಈ ಹೆಸರು ಈಗಾಗಲೇ ಇದೆ');
 put({id:'staff_'+uid(),type:'staff',name:n,h:await staffHash(lic().shopId,n,p)});await sbmCloudSave();r()}
async function resetPin(id){const x=byId(id);if(!premium())return toast(onlyMsg());if(!navigator.onLine)return toast('PIN ಬದಲಿಸಲು ಇಂಟರ್ನೆಟ್ ಬೇಕು');
 const p=prompt(x.name+' — ಹೊಸ PIN (6–8 ಅಂಕೆ)');if(p===null)return;if(!/^\d{6,8}$/.test(p))return toast('6–8 ಅಂಕೆಯ PIN ಹಾಕಿ');
 x.h=await staffHash(lic().shopId,x.name,p);x.u=Date.now();put(x);await sbmCloudSave();toast('ಹೊಸ PIN ಸೇವ್ ಆಗಿದೆ');r()}
function delStaff(id){const x=byId(id);x.del=1;put(x);sbmCloudSave();r()}
const _dash=V.dash;
V.dash=V.more=function(){return planCard()+_dash()+(isRO()?'':`<div class=card><h4>👥 ಸ್ಟಾಫ್ ಲಾಗಿನ್</h4><div class=li><span style="word-break:break-all"><small class=mu>Shop ID</small><br><b>${esc(lic().shopId||'')}</b></span><button class=s onclick="copyText(lic().shopId)">📋</button></div>
 <div class=li><span style="word-break:break-all"><small class=mu>${T3('ಸ್ಟಾಫ್ ಲಾಗಿನ್ ಲಿಂಕ್','Staff login link','स्टाफ़ लॉगिन लिंक')}</small><br>${esc(staffUrl())}</span><button class=s onclick="copyText(staffUrl())">📋</button></div>
 <div class=g><label>ಹೆಸರು<input id=sn></label><label>PIN<input id=sp type=password inputmode=numeric maxlength=8></label></div><button onclick="addStaff()">➕ ಸ್ಟಾಫ್ ಸೇರಿಸಿ</button>
 ${staffList().map(s=>`<div class=li><span>${esc(s.name)}</span><button class="s" onclick="resetPin('${s.id}')">🔑 PIN ಬದಲಿಸಿ</button><button class="s r" onclick="delStaff('${s.id}')">✕</button></div>`).join('')}</div>`)};
// bring staff entries into the owner's app while online
const pullStaff=()=>{if(premium()&&navigator.onLine&&DB&&staffList().length)sbmCloudPull()};
setInterval(pullStaff,300000);addEventListener('online',pullStaff);

// item and metal lists (3 languages + the shop's own additions)
// Every item/metal (built-in or added) can be renamed or deleted; changes are saved as 'jitem' records
const jid=(k,key)=>'ji_b_'+k+'_'+encodeURIComponent(key);
function jlist(k){const i={kn:0,en:1,hi:2}[sbmL()]??0;
 const base=(k=='mt'?JMETALS.map(m=>({key:m,value:m,label:JL(m)})):JITEMS.map(a=>({key:a[1],value:a[i],label:a[i]}))).map(o=>{
  const x=byId(jid(k,o.key));if(!x)return o;if(x.del)return null;
  if(k=='mt'&&JCT.includes(o.key)&&!JCT.includes(x.name))JCT.push(x.name);return{key:o.key,value:x.name,label:x.name}}).filter(Boolean);
 const own=D.filter(x=>x.type=='jitem'&&!x.del&&!x.base&&x.k==k).map(x=>({id:x.id,value:x.name,label:x.name}));
 return k=='mt'?[...base,...own]:[...own,...base]}
function fillLists(mt){const s=document.getElementById('jsel'),m=document.getElementById('mt');if(!s)return;s.replaceChildren(new Option('',''));
 const v=mt||m.value,l=jlist('mt').map(o=>o.value);m.replaceChildren(...[...new Set([...l,...(v?[v]:[])])].map(n=>new Option(n,n)));if(v)m.value=v}
new MutationObserver(()=>{const s=document.getElementById('jsel');if(s&&!s.length)fillLists()}).observe(document.body,{childList:true,subtree:true});fillLists();

const staffUrl=()=>new URL('staff.html',location.href).href;
function copyText(t){navigator.clipboard.writeText(t).then(()=>toast(T3('ಕಾಪಿ ಆಯಿತು','Copied','कॉपी हो गया')))}

/* Simple buy/sell screen: metal -> item -> weight -> rate; extras behind + buttons */
smCard=()=>'';
function T3(k,e,h){return[k,e,h][{kn:0,en:1,hi:2}[sbmL()]??0]}
const jOpen={};let jAll=false;
function label(id,text){const l=$('#'+id).closest('label');if(l&&l.firstChild.nodeType==3)l.firstChild.textContent=text}
function chip(text,on,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;
 b.style.cssText='display:inline-block;width:auto;min-height:0;margin:2px;padding:4px 9px;font-size:12.5px;font-weight:500;line-height:1.35;border-radius:14px;border:1px solid #d4af37;background:'+(on?'#0b3d2e':'transparent')+';color:'+(on?'#f4d675':'inherit');return b}
let jEdit=false;
const askName=old=>(prompt(T3('ಹೆಸರು','Name','नाम'),old||'')||'').trim().slice(0,60);
const taken=(k,n)=>jlist(k).some(o=>o.value.toLowerCase()==n.toLowerCase());
function refresh(mt){const m=$('#mt');if(mt!==undefined)m.replaceChildren();fillLists(mt||undefined);drawChips();calc()}
function addName(k){if(isRO())return;const n=askName();if(!n)return;if(taken(k,n))return toast(T3('ಈ ಹೆಸರು ಇದೆ','Already exists','पहले से है'));
 put({id:'ji_'+uid(),type:'jitem',k,name:n,shop:'',u:Date.now()});k=='mt'?setMetal(n):setItem(n)}
function saveRec(k,o,change){const x=o.id?byId(o.id):byId(jid(k,o.key))||{id:jid(k,o.key),type:'jitem',k,base:o.key,name:o.value,shop:''};
 Object.assign(x,change,{u:Date.now()});put(x)}
function editName(k,o){if(isRO())return;const n=askName(o.value);if(!n||n==o.value)return;if(taken(k,n))return toast(T3('ಈ ಹೆಸರು ಇದೆ','Already exists','पहले से है'));
 const sel=$(k=='mt'?'#mt':'#it').value==o.value;if(k=='mt'&&JCT.includes(o.value))JCT.push(n);saveRec(k,o,{name:n,del:0});
 if(k=='it'&&sel)$('#it').value=n;refresh(k=='mt'&&sel?n:undefined)}
function delName(k,o){if(isRO())return;if(k=='mt'&&jlist('mt').length<2)return;if(!confirm(o.label+' — '+T3('ಅಳಿಸಬೇಕೆ?','Delete?','हटाएँ?')))return;
 const sel=$(k=='mt'?'#mt':'#it').value==o.value;saveRec(k,o,{del:1});if(k=='it'&&sel)$('#it').value='';refresh(k=='mt'&&sel?'':undefined)}
function restoreAll(){D.filter(x=>x.type=='jitem'&&x.base&&x.del).forEach(x=>{x.del=0;x.u=Date.now();put(x)});refresh()}
function setMetal(v){fillLists(v);drawChips();calc()}
function setItem(v){$('#it').value=v;onIt();drawChips()}
function drawChips(){const mb=document.getElementById('jm'),ib=document.getElementById('ji');if(!mb)return;
 const draw=(box,k,list,cur,pick)=>box.replaceChildren(...list.map(o=>{if(!jEdit)return chip(o.label,o.value==cur,()=>pick(o.value));
  const g=document.createElement('span');g.style.cssText='display:inline-flex;align-items:center';g.append(chip('✎ '+o.label,false,()=>editName(k,o)),chip('✕',false,()=>delName(k,o)));return g}),chip('➕',false,()=>addName(k)));
 draw(mb,'mt',jlist('mt'),$('#mt').value,setMetal);
 const all=jlist('it');draw(ib,'it',jAll||jEdit?all:all.slice(0,10),$('#it').value,setItem);
 if(!jEdit)ib.append(chip(jAll?'▲':T3('ಇನ್ನಷ್ಟು ▼','More ▼','और ▼'),false,()=>{jAll=!jAll;drawChips()}));
 ib.append(chip(jEdit?T3('✔ ಮುಗಿಯಿತು','✔ Done','✔ हो गया'):T3('✎ ತಿದ್ದು / ಅಳಿಸಿ','✎ Edit / delete','✎ बदलें / हटाएँ'),jEdit,()=>{jEdit=!jEdit;drawChips()}));
 if(jEdit)ib.append(chip(T3('↺ ಅಳಿಸಿದ್ದನ್ನು ಮರಳಿ ತನ್ನಿ','↺ Restore deleted','↺ हटाए वापस लाएँ'),false,restoreAll))}
function enhance(){const box=$('#dir').closest('.g');if(box.dataset.j)return;box.dataset.j=1;fillLists();
 const row=id=>{let e=document.getElementById(id);while(e&&e.parentElement!==box)e=e.parentElement;return e};
 const place=(id,n)=>{const e=row(id);if(e)e.style.order=n},hide=e=>{if(e)e.style.display='none'};
 const block=(id,title,n)=>{const d=document.createElement('div');d.style.cssText='grid-column:1/-1;order:'+n;const h=document.createElement('b');h.textContent=title;const c=document.createElement('div');c.id=id;d.append(h,c);box.append(d)};
 [...box.children].forEach(e=>e.style.order=50);
 place('dir',1);place('dt',1);place('wk',2);place('pt',2);block('jm',T3('1. ಲೋಹ ಆಯ್ಕೆ','1. Select metal','1. धातु चुनें'),3);block('ji',T3('2. ಆಭರಣ ಆಯ್ಕೆ','2. Select item','2. आभूषण चुनें'),4);
 place('it',5);place('q',6);place('pr',7);place('mk',8);place('mkt',9);place('am',10);
 ['br','un','mt','jsel'].forEach(id=>hide(row(id)));hide(document.getElementById('pki'));
 [...box.children].forEach(e=>{if(e.querySelector(':scope>small.mu'))hide(e)});
 label('it',T3('ಆಭರಣದ ಹೆಸರು','Item name','आभूषण का नाम'));label('q',JCT.includes($('#mt').value)?T3('ಕ್ಯಾರಟ್','Carat','कैरेट'):T3('ತೂಕ (ಗ್ರಾಂ)','Weight (g)','वज़न (ग्राम)'));
 label('pr',T3('ದರ ₹','Rate ₹','भाव ₹'));label('mk',T3('ಮೇಕಿಂಗ್ ಚಾರ್ಜ್','Making charge','मेकिंग चार्ज'));label('mkt',T3('% ಅಥವಾ ₹','% or ₹','% या ₹'));
 label('pu',T3('ಶುದ್ಧತೆ','Purity','शुद्धता'));label('stn',T3('ಕಲ್ಲು / ವಜ್ರ','Stone / diamond','पत्थर / हीरा'));label('stw',T3('ಕ್ಯಾರಟ್','Carat','कैरेट'));label('str',T3('ಕಲ್ಲಿನ ದರ ₹','Stone rate ₹','पत्थर भाव ₹'));label('gp','GST %');
 const bar=document.createElement('div');bar.style.cssText='grid-column:1/-1;order:11';box.append(bar);
 const dsv=document.getElementById('dsv'),bill=dsv&&dsv.closest('.g');
 [['pu',T3('ಶುದ್ಧತೆ','Purity','शुद्धता'),['pu']],['st',T3('ಕಲ್ಲು / ವಜ್ರ','Stone','पत्थर'),['stn','stw','str']],['gst','GST',['gp']],['dis',T3('ರಿಯಾಯಿತಿ','Discount','छूट'),['idv','idt','dsv']]].forEach(([k,name,ids])=>{
  const els=ids.map(id=>id=='dsv'?bill:row(id)).filter(Boolean);ids.forEach((id,n)=>place(id,12+n));
  let open=jOpen[k]||ids.some(id=>id!='idt'&&+(document.getElementById(id)||{}).value>0||(id=='pu'&&$('#pu').value));
  const b=chip('',false,()=>{open=jOpen[k]=!open;show()});
  const show=()=>{els.forEach(e=>e.style.display=open?'':'none');b.textContent=(open?'− ':'+ ')+name};show();bar.append(b)});
 drawChips()}
new MutationObserver(()=>{if(document.getElementById('jsel'))enhance()}).observe(document.body,{childList:true,subtree:true});
const _fill2=fillE;fillE=function(){_fill2();const d=$('#dir').closest('.g');['idv','gp','stw','pu'].forEach(id=>{const e=$('#'+id);if(e.value){let p=e;while(p.parentElement!==d)p=p.parentElement;p.style.display=''}});drawChips()};

/* Classic = offline only (phone/PC). Premium = cloud sync, Drive backup, staff login. */
function premium(){return lic().edition==='PREMIUM'}
const onlyMsg=()=>T3('ಇದು Premium ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ','Premium members only','केवल Premium सदस्यों के लिए');
function planCard(){const p=premium(),trial=lic().plan=='TRIAL';
 const F=[['☁',T3('ಆನ್‌ಲೈನ್ sync','Online sync','ऑनलाइन sync')],['🗂',T3('Drive backup','Drive backup','Drive backup')],['👥',T3('ಸ್ಟಾಫ್ ಲಾಗಿನ್','Staff login','स्टाफ़ लॉगिन')],['📱',T3('ಮಾಲೀಕ–ಸ್ಟಾಫ್ ಎಂಟ್ರಿ ಜೋಡಣೆ','Owner–staff entries together','मालिक–स्टाफ़ एंट्री साथ')]];
 return `<div class="jplan ${p?'jpro':''}"><div class=jt>${p?'👑 PREMIUM':'📴 CLASSIC'}${trial?' · TRIAL':''}</div>
 <div class=jn>${esc(lic().shopName||'SBM Jewellery')}</div><small>${lic().expiry?T3('ಮಾನ್ಯತೆ: ','Valid till: ','वैधता: ')+esc(lic().expiry):''}</small>
 <div class=jf>${F.map(([i,n])=>`<span>${p?i:'🔒'} ${n}</span>`).join('')}</div>
 ${p&&!trial?'':`<button type=button onclick="upgrade()">👑 ${T3('Premium ಪಡೆಯಿರಿ','Get Premium','Premium लें')}</button>`}</div>`}
function upgrade(){window.open('https://wa.me/91'+SBM_SUPPORT_PHONE+'?text='+encodeURIComponent('SBM Jewellery Premium ಬೇಕು. Shop ID: '+lic().shopId))}
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.jplan{border-radius:18px;padding:16px;margin-bottom:12px;border:1px solid #c9c2ad;background:#efeade;color:#333}
.jplan .jt{font-weight:800;letter-spacing:2px;font-size:13px}.jplan .jn{font-size:21px;font-weight:700;margin:4px 0}
.jplan .jf{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.jplan .jf span{font-size:12px;padding:4px 9px;border-radius:12px;border:1px solid #0002}
.jplan button{margin-top:12px;background:#d4af37;color:#06281e;border:0;border-radius:22px;padding:10px 18px;font-weight:700}
.jpro{color:#fff;border:2px solid #d4af37;background:linear-gradient(135deg,#041f17,#0f5a43 55%,#041f17);box-shadow:0 8px 22px #06281e55;position:relative;overflow:hidden}
.jpro .jt,.jpro .jn{color:#f4d675}.jpro .jf span{border-color:#d4af3788;background:#d4af3722}
.jpro:after{content:'💎';position:absolute;right:12px;top:6px;font-size:54px;opacity:.25}`}));
const _gt=gtoken,_sync=sync,_save=sbmCloudSave,_pull=sbmCloudPull,_snap=dailySnap,_rest=driveRestore;
gtoken=function(...a){if(!premium()){toast(onlyMsg());return Promise.reject(new Error('premium'))}return _gt(...a)};
sync=async function(...a){if(premium())return _sync(...a)};
sbmCloudSave=async function(){if(premium())return _save()};
sbmCloudPull=async function(){if(premium())return _pull()};
dailySnap=async function(){if(premium())return _snap()};
driveRestore=async function(...a){if(!premium())return toast(onlyMsg());return _rest(...a)};

/* Admin: edit every license-sheet field, including Classic / Premium */
const adminApi=async(action,x)=>{const c=JSON.parse(sessionStorage.sbmAdmin||'{}'),r=await sbmCall({action,adminToken:c.token,...x});if(!r.ok)throw new Error(r.error||r.status);return r};
const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const BX='display:block;width:100%;box-sizing:border-box;padding:9px;margin:4px 0;border:1px solid #0b3d2e;border-radius:8px;font-size:14px;background:#fff;color:#111;text-align:left';
async function adminShops(){
 const w=el('div',{id:'jadm'});w.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#f7efd2;color:#111;overflow:auto;padding:14px';document.body.append(w);
 const close=el('button',{textContent:'✕ ಮುಚ್ಚಿ',onclick:()=>w.remove()}),q=el('input',{placeholder:'🔍 ಅಂಗಡಿ / ಮೊಬೈಲ್ / Gmail',style:BX}),box=el('div',{textContent:'…'});close.style.cssText=BX;w.append(close,q,box);
 const load=async()=>{try{const S=(await adminApi('adminList')).shops;
  const list=()=>box.replaceChildren(...S.filter(x=>[x.shopName,x.phone,x.owner,x.shopId].join(' ').toLowerCase().includes(q.value.toLowerCase())).map(x=>el('button',{style:BX,textContent:(x.edition=='PREMIUM'?'👑 ':'📴 ')+x.shopName+' · '+x.phone+' · '+x.plan+' · '+x.status+' · '+x.expiry,onclick:()=>edit(x)})));q.oninput=list;list()}catch(e){box.textContent=e.message}};
 const edit=x=>{const F={};const field=(k,name,type,opts)=>{const i=opts?el('select',{},...opts.map(([v,t])=>new Option(t,v))):el('input',{type:type||'text'});i.style.cssText=BX;
   if(opts&&x[k]&&!opts.some(o=>o[0]==x[k]))i.append(new Option(x[k],x[k]));i.value=x[k]??'';F[k]=[i,i.value];return el('label',{},name,i)};
  const clear=el('input',{type:'checkbox'});
  const save=el('button',{style:BX,textContent:'💾 ಸೇವ್',onclick:async()=>{const f={};for(const k in F)if(F[k][0].value!==F[k][1])f[k]=F[k][0].value;if(clear.checked)f.clearDevices=1;
    try{save.disabled=true;await adminApi('adminSaveShop',{row:x.row,shopId:x.shopId,f});toast('ಸೇವ್ ಆಯಿತು');q.style.display='';load()}catch(e){alert(e.message);save.disabled=false}}});
  q.style.display='none';
  box.replaceChildren(el('button',{style:BX,textContent:'← ಹಿಂದೆ',onclick:()=>{q.style.display='';load()}}),el('b',{textContent:x.shopId}),
   field('edition','ಸದಸ್ಯತ್ವ',0,[['CLASSIC','📴 Classic'],['PREMIUM','👑 Premium']]),field('status','ಸ್ಥಿತಿ',0,['ACTIVE','EXPIRED','SUSPENDED','PENDING'].map(v=>[v,v])),
   field('plan','Plan',0,['TRIAL','OFFLINE','LIFETIME'].map(v=>[v,v])),field('start','ಆರಂಭ','date'),field('expiry','ಮುಕ್ತಾಯ','date'),field('limit','ಸಾಧನ ಮಿತಿ','number'),
   field('shopName','ಅಂಗಡಿ ಹೆಸರು'),field('person','ಮಾಲೀಕರ ಹೆಸರು'),field('owner','ಲಾಗಿನ್ Gmail'),field('phone','ಮೊಬೈಲ್','tel'),field('address','ವಿಳಾಸ'),field('gst','GSTIN'),field('notes','ಟಿಪ್ಪಣಿ'),
   el('label',{},clear,' ನೋಂದಾಯಿತ ಸಾಧನಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ'),save)};
 load()}
// show the button only while the admin panel is open
setInterval(()=>{let b=document.getElementById('jadmbtn');const on=!!sessionStorage.sbmAdmin&&!!document.getElementById('sbm-admin');
 if(on&&!b){b=el('button',{id:'jadmbtn',textContent:'👑 ಅಂಗಡಿ ತಿದ್ದು',onclick:adminShops});b.style.cssText='position:fixed;right:12px;bottom:16px;z-index:2147483646;padding:12px 16px;border-radius:24px;background:#0b3d2e;color:#f4d675;border:2px solid #d4af37';document.body.append(b)}
 else if(!on&&b)b.remove()},1500);

/* Premium: today's Indian (IBJA) rate, per gram, before GST and making */
// [key, metal, purity, source, factor]; admin enters gold /10g, silver /kg, platinum /10g
const RATES=[['g24','ಚಿನ್ನ','24K','gold',1/10],['g22','ಚಿನ್ನ','22K (916)','gold',916/999/10],['g18','ಚಿನ್ನ','18K','gold',750/999/10],['g14','ಚಿನ್ನ','14K','gold',585/999/10],
 ['s999','ಬೆಳ್ಳಿ','999','silver',1/1000],['s925','ಬೆಳ್ಳಿ','925','silver',925/999/1000],['p999','ಪ್ಲಾಟಿನಂ','PT999','plat',1/10],['p950','ಪ್ಲಾಟಿನಂ','PT950','plat',950/999/10],['p900','ಪ್ಲಾಟಿನಂ','PT900','plat',900/999/10]];
const rget=()=>{try{return JSON.parse(localStorage.sbjRates)||{}}catch(e){return{}}},rset=o=>localStorage.sbjRates=JSON.stringify({...rget(),...o});
const ymd=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
function rateOf(x){const d=rget(),m=(d.manual||{})[x[0]];if(m>0)return m;const b=(d.base||{})[x[3]];return b?r2(b*x[4]*(1+(d.adj||0)/100)):0}
const rs=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const mName=m=>JL(m).split(' / ')[{kn:0,en:1,hi:2}[sbmL()]??0];
let rBusy=false;
async function loadRates(force){if(rBusy||!premium()||!lic().key||!navigator.onLine||(!force&&(rget().base||{}).date===ymd()))return;rBusy=true;
 try{const x=await sbmCall({action:'metalRates',key:lic().key,device:sbmDevice()});if(!x.ok)throw new Error(x.error||x.status);
  if(x.rates&&(force||x.rates.date!==(rget().base||{}).date)){rset({base:x.rates,manual:{}});toast(T3('ಹೊಸ ದರ ಬಂದಿದೆ','New rate received','नया भाव आ गया'));drawRates();if(document.getElementById('jrates'))r()}
  else if(force)toast(T3('ಹೊಸ ದರ ಇನ್ನೂ ಬಂದಿಲ್ಲ','No newer rate yet','नया भाव अभी नहीं आया'))}
 catch(e){if(force)toast(e.message)}rBusy=false}
function editRate(k,v){rset({manual:{...rget().manual,[k]:+v||0}});r()}
function editAdj(v){rset({adj:+v||0,manual:{}});r()}
function rateCard(){if(!premium())return `<div class=card id=jrates><b>🔒 ${T3('ಇಂದಿನ ದರ','Today’s rate','आज का भाव')}</b><p class=mu>${onlyMsg()}</p></div>`;
 const b=rget().base,old=b&&b.date!==ymd();
 return `<div class=card id=jrates style="border:2px solid #d4af37"><h4>📈 ${T3('ಇಂದಿನ ದರ / ಗ್ರಾಂ','Today’s rate / gram','आज का भाव / ग्राम')}</h4>
 <small class=mu>${b?T3('ಭಾರತ ಅಂದಾಜು ದರ','India approx. rate','भारत अनुमानित भाव')+' · '+b.date+(old?' ⚠ '+T3('ಹಳೆಯ ದರ','old rate','पुराना भाव'):''):T3('ದರ ಇನ್ನೂ ಬಂದಿಲ್ಲ','No rate yet','भाव अभी नहीं आया')} · GST ${T3('ಪ್ರತ್ಯೇಕ','extra','अलग')}</small>
 ${['ಚಿನ್ನ','ಬೆಳ್ಳಿ','ಪ್ಲಾಟಿನಂ'].map(m=>`<div style="margin-top:8px"><b>${mName(m)}</b></div>`+RATES.filter(x=>x[1]==m).map(x=>`<div class=li><span>${x[2]}</span><input type=number step=any min=0 style="width:120px;text-align:right" value="${rateOf(x)||''}" onchange="editRate('${x[0]}',this.value)"></div>`).join('')).join('')}
 <label style="margin-top:8px">${T3('ನನ್ನ ಅಂಗಡಿ ಹೊಂದಾಣಿಕೆ % (ಒಮ್ಮೆ ಹಾಕಿದರೆ ಸಾಕು)','My shop adjustment % (set once)','मेरी दुकान समायोजन % (एक बार)')}<input type=number step=any value="${rget().adj||0}" onchange="editAdj(this.value)"></label>
 <button type=button onclick="loadRates(true)">🔄 ${T3('ಹೊಸ ದರ','Refresh','ताज़ा करें')}</button></div>`}
const _dash3=V.dash;V.dash=V.more=function(){return rateCard()+_dash3()};
// rate buttons under the rate box on the buy/sell screen
function drawRates(){const pr=document.getElementById('pr');if(!pr)return;let box=document.getElementById('jrq');
 if(!box){const d=$('#dir').closest('.g');box=el('div',{id:'jrq'});box.style.cssText='grid-column:1/-1;order:7';d.append(box)}
 box.replaceChildren(...(premium()?RATES.filter(x=>x[1]==$('#mt').value&&rateOf(x)):[]).map(x=>chip(x[2]+' '+rs(rateOf(x)),$('#pu').value==x[2],()=>{$('#pr').value=rateOf(x);$('#pu').value=x[2];calc();drawRates()})))}
const _chips=drawChips;drawChips=function(){_chips();drawRates()};
setTimeout(loadRates,4000);setInterval(loadRates,3600000);addEventListener('online',()=>loadRates());
