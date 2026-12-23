/* Jewellery billing + staff management (loaded after the main app) */
const num=i=>Math.max(0,+((document.getElementById(i)||{}).value)||0);
function jcalc(q,pr,mk,mkt,gp){const metal=q*pr,mkv=mkt=='p'?metal*mk/100:mkt=='g'?q*mk:mk,sub=metal+mkv,gstv=sub*gp/100;return{mkv:r2(mkv),gstv:r2(gstv),amt:r2(sub+gstv)}}
function jx(x){if(!x||!x.mt)return'';return ' ['+x.mt+(x.pu?' '+x.pu:'')+(+x.mkv?' · ಮೇಕಿಂಗ್ '+fmt(x.mkv)+(x.mkt=='p'?' ('+x.mk+'%)':''):'')+(+x.gstp?' · GST '+x.gstp+'% '+fmt(x.gstv):'')+(x.by?' · 👤'+x.by:'')+']'}
calc=function(){const v=jcalc(num('q'),num('pr'),num('mk'),g('mkt'),num('gp')).amt;$('#am').value=v||'';sumR()};
onQ=onP=calc;
const _cur=curItem;
curItem=function(){const o=_cur();if(!o)return o;const c=jcalc(num('q'),num('pr'),num('mk'),g('mkt'),num('gp'));
 return Object.assign(o,{unit:o.qty?'g':'',price:num('pr')||o.price,mt:g('mt'),pu:g('pu').trim(),mk:num('mk'),mkt:g('mkt'),mkv:c.mkv,gstp:num('gp'),gstv:c.gstv})};
const _fill=fillE;
fillE=function(){_fill();const x=byId(EDIT);if(!x)return;$('#mt').value=x.mt||'ಚಿನ್ನ';$('#pu').value=x.pu||'';$('#mk').value=x.mk||'';$('#mkt').value=x.mkt||'p';$('#gp').value=x.gstp||''};

async function staffHash(shopId,name,pin){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(shopId+'|'+name.toLowerCase()+'|'+pin));return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
const staffList=()=>D.filter(x=>x.type=='staff'&&!x.del);
async function addStaff(){const n=g('sn').trim(),p=g('sp');if(!n||!/^\d{6,8}$/.test(p))return toast('ಹೆಸರು ಮತ್ತು 6–8 ಅಂಕೆಯ PIN ಹಾಕಿ');
 if(staffList().some(s=>s.name.toLowerCase()==n.toLowerCase()))return toast('ಈ ಹೆಸರು ಈಗಾಗಲೇ ಇದೆ');
 put({id:'staff_'+uid(),type:'staff',name:n,h:await staffHash(lic().shopId,n,p)});await sbmCloudSave();r()}
function delStaff(id){const x=byId(id);x.del=1;put(x);sbmCloudSave();r()}
const _dash=V.dash;
V.dash=V.more=function(){return _dash()+(isRO()?'':`<div class=card><h4>👥 ಸ್ಟಾಫ್ ಲಾಗಿನ್</h4><p class=mu>Shop ID: <b>${esc(lic().shopId||'')}</b> · ಸ್ಟಾಫ್ ಪುಟ: <a href="staff.html">staff.html</a></p>
 <div class=g><label>ಹೆಸರು<input id=sn></label><label>PIN<input id=sp type=password inputmode=numeric maxlength=8></label></div><button onclick="addStaff()">➕ ಸ್ಟಾಫ್ ಸೇರಿಸಿ</button>
 ${staffList().map(s=>`<div class=li><span>${esc(s.name)}</span><button class="s r" onclick="delStaff('${s.id}')">✕</button></div>`).join('')}</div>`)};
// bring staff entries into the owner's app while online
const pullStaff=()=>{if(navigator.onLine&&DB&&staffList().length)sbmCloudPull()};
setInterval(pullStaff,60000);addEventListener('online',pullStaff);
