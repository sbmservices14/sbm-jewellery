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
async function addStaff(){const n=g('sn').trim(),p=g('sp');if(!n||!/^\d{6,8}$/.test(p))return toast('ಹೆಸರು ಮತ್ತು 6–8 ಅಂಕೆಯ PIN ಹಾಕಿ');
 if(staffList().some(s=>s.name.toLowerCase()==n.toLowerCase()))return toast('ಈ ಹೆಸರು ಈಗಾಗಲೇ ಇದೆ');
 put({id:'staff_'+uid(),type:'staff',name:n,h:await staffHash(lic().shopId,n,p)});await sbmCloudSave();r()}
async function resetPin(id){const x=byId(id);if(!navigator.onLine)return toast('PIN ಬದಲಿಸಲು ಇಂಟರ್ನೆಟ್ ಬೇಕು');
 const p=prompt(x.name+' — ಹೊಸ PIN (6–8 ಅಂಕೆ)');if(p===null)return;if(!/^\d{6,8}$/.test(p))return toast('6–8 ಅಂಕೆಯ PIN ಹಾಕಿ');
 x.h=await staffHash(lic().shopId,x.name,p);x.u=Date.now();put(x);await sbmCloudSave();toast('ಹೊಸ PIN ಸೇವ್ ಆಗಿದೆ');r()}
function delStaff(id){const x=byId(id);x.del=1;put(x);sbmCloudSave();r()}
const _dash=V.dash;
V.dash=V.more=function(){return _dash()+(isRO()?'':`<div class=card><h4>👥 ಸ್ಟಾಫ್ ಲಾಗಿನ್</h4><div class=li><span style="word-break:break-all"><small class=mu>Shop ID</small><br><b>${esc(lic().shopId||'')}</b></span><button class=s onclick="copyText(lic().shopId)">📋</button></div>
 <div class=li><span style="word-break:break-all"><small class=mu>${T3('ಸ್ಟಾಫ್ ಲಾಗಿನ್ ಲಿಂಕ್','Staff login link','स्टाफ़ लॉगिन लिंक')}</small><br>${esc(staffUrl())}</span><button class=s onclick="copyText(staffUrl())">📋</button></div>
 <div class=g><label>ಹೆಸರು<input id=sn></label><label>PIN<input id=sp type=password inputmode=numeric maxlength=8></label></div><button onclick="addStaff()">➕ ಸ್ಟಾಫ್ ಸೇರಿಸಿ</button>
 ${staffList().map(s=>`<div class=li><span>${esc(s.name)}</span><button class="s" onclick="resetPin('${s.id}')">🔑 PIN ಬದಲಿಸಿ</button><button class="s r" onclick="delStaff('${s.id}')">✕</button></div>`).join('')}</div>`)};
// bring staff entries into the owner's app while online
const pullStaff=()=>{if(navigator.onLine&&DB&&staffList().length)sbmCloudPull()};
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
