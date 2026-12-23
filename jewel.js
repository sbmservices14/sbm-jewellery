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
V.dash=V.more=function(){return _dash()+(isRO()?'':`<div class=card><h4>👥 ಸ್ಟಾಫ್ ಲಾಗಿನ್</h4><p class=mu>Shop ID: <b>${esc(lic().shopId||'')}</b> · ಸ್ಟಾಫ್ ಪುಟ: <a href="staff.html">staff.html</a></p>
 <div class=g><label>ಹೆಸರು<input id=sn></label><label>PIN<input id=sp type=password inputmode=numeric maxlength=8></label></div><button onclick="addStaff()">➕ ಸ್ಟಾಫ್ ಸೇರಿಸಿ</button>
 ${staffList().map(s=>`<div class=li><span>${esc(s.name)}</span><button class="s" onclick="resetPin('${s.id}')">🔑 PIN ಬದಲಿಸಿ</button><button class="s r" onclick="delStaff('${s.id}')">✕</button></div>`).join('')}</div>`)};
// bring staff entries into the owner's app while online
const pullStaff=()=>{if(navigator.onLine&&DB&&staffList().length)sbmCloudPull()};
setInterval(pullStaff,300000);addEventListener('online',pullStaff);

// item and metal lists (3 languages + the shop's own additions)
const custom=k=>D.filter(x=>x.type=='jitem'&&!x.del&&x.k==k).map(x=>x.name);
function fillLists(mt){const s=document.getElementById('jsel'),m=document.getElementById('mt');if(!s)return;const i={kn:0,en:1,hi:2}[sbmL()]??0;
 s.replaceChildren(new Option('— ಆಯ್ಕೆ ಮಾಡಿ —',''),...JITEMS.map(a=>new Option(a.join(' / '),a[i])),...custom('it').map(n=>new Option(n,n)),new Option('➕ ಹೊಸ ಐಟಂ ಸೇರಿಸಿ','+it'),new Option('➕ ಹೊಸ ಲೋಹ/ಕಲ್ಲು ವಿಧ','+mt'));
 const v=mt||m.value;m.replaceChildren(...[...new Set([...JMETALS,...custom('mt'),...(v?[v]:[])])].map(n=>new Option(n,n)));if(v)m.value=v}
function pickItem(s){let v=s.value;if(v[0]=='+'){const k=v.slice(1),n=(prompt('ಹೊಸ ಹೆಸರು')||'').trim().slice(0,60);s.value='';if(!n||isRO())return;put({id:'ji_'+uid(),type:'jitem',k,name:n,shop:''});fillLists(k=='mt'?n:'');if(k=='mt')return;v=n}
 if(v){$('#it').value=v;onIt()}}
new MutationObserver(()=>{const s=document.getElementById('jsel');if(s&&!s.length)fillLists()}).observe(document.body,{childList:true,subtree:true});fillLists();

// attractive Shop ID / staff link card at the top of home
const staffUrl=()=>new URL('staff.html',location.href).href;
function copyText(t){navigator.clipboard.writeText(t).then(()=>toast('ಕಾಪಿ ಆಯಿತು'))}
const _home=V.dash;
V.dash=V.more=function(){return (isRO()?'':`<div style="background:linear-gradient(135deg,#06281e,#12634a);color:#fff;border:2px solid #d4af37;border-radius:16px;padding:16px;margin-bottom:12px">
 <div style="font-size:20px;font-weight:700;color:#f4d675">💎 ${esc(lic().shopName||'SBM Jewellery')}</div><div>${esc(lic().address||'')}</div>
 <div style="margin-top:10px;color:#f4d675">SHOP ID</div><div style="font-family:monospace;word-break:break-all">${esc(lic().shopId||'')}</div><button onclick="copyText(lic().shopId)">📋 ID ಕಾಪಿ</button>
 <div style="margin-top:10px;color:#f4d675">ಸ್ಟಾಫ್ ಲಾಗಿನ್ ವಿಳಾಸ</div><div style="word-break:break-all">${esc(staffUrl())}</div><button onclick="copyText(staffUrl())">📋 ಲಿಂಕ್ ಕಾಪಿ</button>
 <button onclick="window.open('https://wa.me/?text='+encodeURIComponent('SBM Jewellery ಸ್ಟಾಫ್ ಲಾಗಿನ್: '+staffUrl()+' Shop ID: '+lic().shopId))">🟢 WhatsApp</button></div>`)+_home()};
