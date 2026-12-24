/* SBM Pro: GST, quotation & billing, old gold, orders, PIN lock, privacy */
const nv=i=>+((document.getElementById(i)||{}).value)||0,sv=i=>((document.getElementById(i)||{}).value||'').trim();
Object.assign(TR,{invoice:['ಕೊಟೇಶನ್ ಮತ್ತು ಬಿಲ್ಲಿಂಗ್','Quotation & Billing','कोटेशन और बिलिंग'],bill:['ಕೊಟೇಶನ್ / ಬಿಲ್ಲಿಂಗ್','Quotation / Billing','कोटेशन / बिलिंग'],brand:['ಲೋಹ / ಶುದ್ಧತೆ','Metal / Purity','धातु / शुद्धता'],qtyNote:['ತೂಕ × ದರ + ವೇಸ್ಟೇಜ್ + ಮೇಕಿಂಗ್ + ಕಲ್ಲು + GST (ಐಚ್ಛಿಕ)','Weight × rate + wastage + making + stone + GST (optional)','वज़न × भाव + वेस्टेज + मेकिंग + पत्थर + GST (वैकल्पिक)']});

/* one formula for screen, save and bill. GST is charged after discount */
function parts(){const metal=r2(nv('q')*nv('pr'))||(!nv('q')?nv('am'):0),wv=r2(metal*nv('wst')/100),m=nv('mk'),k=g('mkt'),mkv=r2(k=='p'?metal*m/100:k=='g'?nv('q')*m:m),stv=r2(nv('stw')*nv('str')),gp=nv('gp'),gpm=sv('gpm')===''?gp:nv('gpm');
 const base=r2(metal+wv+mkv+stv),gstv=r2((metal+wv+stv)*gp/100+mkv*gpm/100);return{metal,wv,mkv,stv,gstp:gp,gpm,base,gstv,auto:r2(base+gstv)}}
calc=onQ=onP=function(){const p=parts();if(nv('q')&&nv('pr'))$('#am').value=p.auto||'';sumR()};
/* a typed total never changes the rate: the difference is discount or round-off */
onA=function(){AMAN=0;sumR()};
function split(x,share){const less=r2((x.idisc||0)+(x.xd||0)+share),tax=r2(x.base-less),gstv=x.base?r2(x.gstv*tax/x.base):0;return{disc:less,gstv,amt:r2(tax+gstv+(x.ro||0))}}
const _ci=curItem;
curItem=function(){const o=_ci();if(!o)return o;const p=parts(),typed=nv('am')||p.auto,d=r2(typed-p.auto);let xd=0,ro=0;
 if(!nv('q')){p.base=r2(typed-p.mkv-p.stv>0?p.base:typed)}else if(d<=-1)xd=r2(-d*p.base/p.auto);else ro=d;
 const idisc=idOf(p.base);if(idisc+xd>p.base){toast(t('badDisc'));return null}
 return Object.assign(o,p,{brand:'',price:nv('pr'),gross:typed,amt:typed,idisc,xd,ro,wst:nv('wst'),gw:nv('gw'),sw:nv('sw'),gpm:p.gpm,huid:sv('huid').toUpperCase()})};
function totals(items){const sub=r2(items.reduce((a,x)=>a+x.base-(x.idisc||0)-(x.xd||0),0));let D=discOf(sub),left=D;
 const rows=items.map((x,i)=>{const s=i==items.length-1?left:r2(sub?D*(x.base-(x.idisc||0)-(x.xd||0))/sub:0);left=r2(left-s);return split(x,s)});
 return{sub,D,rows,net:r2(rows.reduce((a,x)=>a+x.amt,0))}}
sumR=function(){const e=$('#bsum');if(!e)return;const cur_=nv('am')||nv('q')?curItem():0,items=[...(EDIT?[]:CART),...(cur_?[cur_]:[])];if(!items.length){e.innerHTML='';return}
 const T=totals(items),gst=r2(T.rows.reduce((a,x)=>a+x.gstv,0)),og=r2(nv('ogw')*nv('ogr')),less=r2(T.rows.reduce((a,x)=>a+x.disc,0)),line=(n,v)=>`<div class=li><span>${n}</span><b>${v}</b></div>`;
 e.innerHTML='<div class=note>'+line(T3('ಮೌಲ್ಯ','Value','मूल्य'),fmt(items.reduce((a,x)=>a+x.base,0)))+(less?line(T3('ರಿಯಾಯಿತಿ','Discount','छूट'),'− '+fmt(less)):'')+(gst?line('CGST',fmt(gst/2))+line('SGST',fmt(gst/2)):'')+line(T3('ಒಟ್ಟು (round-off ಸೇರಿ)','Total (with round-off)','कुल'),fmt(T.net))+(og?line(T3('ಹಳೆಯ ಚಿನ್ನ','Old gold','पुराना सोना'),'− '+fmt(og))+line(T3('ಕೊಡಬೇಕಾದದ್ದು','Payable','देय'),fmt(T.net-og)):'')+'</div>'};
saveE=function(go){if(isRO())return toast(t('roNo'));const wp=g('pt')?'':sv('wp'),wn=g('pt')?'':sv('wn');
 if(go&&wp&&!waNum(wp))return toast('ಮೊಬೈಲ್ 10 ಅಂಕೆ ಹಾಕಿ');
 const cu=curItem();if(cu===null)return;const items=EDIT?[]:[...CART];if(cu)items.push(cu);if(!items.length)return toast(t('needItem'));
 const dir=g('dir'),party=g('pt'),date=g('dt')||today(),md=g('md'),old=EDIT?byId(EDIT):null,T=totals(items);
 const ogw=old?old.ogw||0:nv('ogw'),ogr=old?old.ogr||0:nv('ogr'),ogv=old?old.ogv||0:dir=='S'?r2(ogw*ogr):0;
 if(ogv>T.net+.009)return toast('ಹಳೆಯ ಚಿನ್ನದ ಮೌಲ್ಯ ಬಿಲ್‌ಗಿಂತ ಹೆಚ್ಚು');
 const pv=sv('pd');if(md=='Partial'&&pv==='')return toast(t('needPaid'));
 const cash=pv===''?(md=='Pending'?0:r2(T.net-ogv)):r2(+pv);if(cash<0)return toast(t('badPaid'));const pd=r2(cash+ogv);
 if(pd<T.net-.009&&!party)return toast(t('needParty'));
 const bno=old&&old.bno||(dir=='S'?1+Math.max(0,...L('txn').filter(x=>x.shop==cur).map(x=>+x.bno||0)):0),bid=old?old.bid||old.id:uid(),at=old?old.at:Date.now();
 if(old){old.del=2;put(old)}EDIT='';let rem=pd;
 items.forEach((x,i)=>{const s=T.rows[i],p=i==items.length-1?rem:Math.min(s.amt,rem);rem=r2(rem-p);
  put({...x,id:uid(),bid,at,bno,type:'txn',shop:cur,date,dir,party,wn,wp,mode:md,paid:p,amt:s.amt,gstv:s.gstv,disc:s.disc,ogv:i?0:ogv,ogw:i?0:ogw,ogr:i?0:ogr})});
 if(ogv&&!old)put({id:uid(),bid:uid(),at,type:'txn',shop:cur,date,dir:'P',party,wn,wp,item:'ಹಳೆಯ ಚಿನ್ನ',mt:'ಚಿನ್ನ',qty:ogw,unit:'g',price:ogr,amt:ogv,gross:ogv,paid:ogv,mode:'Exchange'});
 CART=[];toast(t('saved'));r();
 const x0={party,wn,wp,date};if(dir=='S'&&(party||wn||wp)){if(go=='wa')waBillNow(x0);else if(go=='sh'){BP=party||'w:'+wk(x0);BD=date;shareDoc('bill')}}};

const _ai=addItem;addItem=function(){const n=CART.length;_ai();if(CART.length>n)['gw','sw','wst','gpm','huid'].forEach(i=>$('#'+i).value='')};
const _f=fillE;fillE=function(){_f();const x=byId(EDIT);if(!x)return;['gw','sw','wst','gpm','huid'].forEach(i=>$('#'+i).value=x[i]||'');$('#pd').value=r2(x.paid-(x.ogv||0));document.querySelectorAll('#xbar button').forEach(b=>b.openIf());sumR()};
function addFields(){const d=$('#dir')&&$('#dir').closest('.g');if(!d||document.getElementById('gw'))return;
 const add=(id,text,order,type='number')=>{const i=el('input',{id,type,step:'any',min:0}),l=el('label',{},text,i);l.style.order=order;d.append(l);i.oninput=()=>{if(id=='huid')return;if(id=='ogw'||id=='ogr')return sumR();if((id=='gw'||id=='sw')&&nv('gw'))$('#q').value=Math.max(0,+(nv('gw')-nv('sw')).toFixed(3))||'';calc()}};
 add('gw',T3('Gross ತೂಕ (g)','Gross weight (g)','ग्रॉस वज़न'),5);add('sw',T3('ಕಲ್ಲಿನ ತೂಕ (g)','Stone weight (g)','पत्थर वज़न'),5);add('wst',T3('ವೇಸ್ಟೇಜ್ %','Wastage %','वेस्टेज %'),8);
 add('gpm',T3('ಮೇಕಿಂಗ್ GST % (ಖಾಲಿ = ಮೇಲಿನ %)','Making GST % (blank = same)','मेकिंग GST %'),15);add('huid','HUID',15,'text');
 add('ogw',T3('ಹಳೆಯ ಚಿನ್ನ net ತೂಕ (g)','Old gold net weight (g)','पुराना सोना वज़न'),16);add('ogr',T3('ಹಳೆಯ ಚಿನ್ನ ದರ ₹/g','Old gold rate ₹/g','पुराना सोना भाव'),16);
 const bar=el('div',{id:'xbar'});bar.style.cssText='grid-column:1/-1;order:11;display:flex;gap:6px;flex-wrap:wrap';d.append(bar);
 const fold=(name,ids)=>{const els=ids.map(i=>$('#'+i).parentElement);let open=false;const b=chip('',false,()=>{open=!open;show()}),show=()=>{els.forEach(e=>e.style.display=open?'':'none');b.textContent=(open?'− ':'+ ')+name};b.openIf=()=>{if(ids.some(i=>$('#'+i).value)){open=true;show()}};show();bar.append(b)};
 fold(T3('ತೂಕ ವಿವರ / HUID','Weight details / HUID','वज़न विवरण'),['gw','sw','wst','huid','gpm']);if(g('dir')=='S')fold(T3('ಹಳೆಯ ಚಿನ್ನ','Old gold','पुराना सोना'),['ogw','ogr']);
 const top=id=>{let e=id[0]=='['?d.querySelector(id):document.getElementById(id);while(e&&e.parentElement!==d)e=e.parentElement;return e};
 const acts=top('[onclick^="addItem"]');if(acts)acts.style.order=60;
 const wk=top('wn');if(wk){wk.style.gridColumn='1/-1';wk.style.minWidth=0}
 d.querySelectorAll('#wn,#wp').forEach(i=>{i.style.width='100%';i.parentElement.style.minWidth=0});
 d.parentElement.querySelectorAll('[onclick^="ADV="],[onclick^="newCust"]').forEach(e=>e.style.display='none')}
new MutationObserver(addFields).observe(document.body,{childList:true,subtree:true});

/* quotation & billing: screen, PDF, WhatsApp. GST and GSTIN appear only if used */
function billData(){const T=billT(),s=k=>r2(T.reduce((a,x)=>a+(+x[k]||0),0)),gst=s('gstv'),ro=s('ro'),amt=s('amt'),paid=s('paid'),og=s('ogv');
 const rows=T.map(x=>({x,name:[x.item,x.mt,x.pu,x.huid&&'HUID '+x.huid].filter(Boolean).join(' · '),wt:(x.gw?'G '+x.gw+' / S '+(x.sw||0)+' / N ':'')+qd(x),rate:rd(x),mk:r2((x.wv||0)+(+x.mkv||0)),st:+x.stv||0,val:x.base||r2(x.amt+(+x.disc||0))}));
 const val=r2(rows.reduce((a,y)=>a+y.val,0)),F=[[T3('ಮೌಲ್ಯ','Value','मूल्य'),val]];
 if(s('disc'))F.push([T3('ರಿಯಾಯಿತಿ','Discount','छूट'),-s('disc')]);if(gst)F.push(['CGST',r2(gst/2)],['SGST',r2(gst-r2(gst/2))]);if(ro)F.push(['Round-off',ro]);
 F.push([t('total'),amt]);if(og)F.push([T3('ಹಳೆಯ ಚಿನ್ನ','Old gold','पुराना सोना'),-og]);F.push([t('paid'),r2(paid-og)],[t('balance'),r2(amt-paid)]);
 const no=[...new Set(T.map(x=>x.bno).filter(Boolean))].join(', ');return{rows,F,no,gstin:biz().gst}}
const money=v=>(v<0?'− ':'')+fmt(Math.abs(v));
const headLine=d=>[d.no&&'No. '+d.no,fd(BD),d.gstin&&'GSTIN '+d.gstin,'HSN 7113'].filter(Boolean).join(' · ');
const H=()=>[t('item'),T3('ತೂಕ','Weight','वज़न'),t('rate'),T3('ಮೇಕಿಂಗ್+ವೇಸ್ಟೇಜ್','Making+Wastage','मेकिंग+वेस्टेज'),T3('ಕಲ್ಲು','Stone','पत्थर'),t('amount')];
const cells=y=>[y.name,y.wt,y.rate,y.mk?fmt(y.mk):'',y.st?fmt(y.st):'',fmt(y.val)];
V.bill=()=>{const d=billData(),p=billP();return `<div class=card style="max-width:720px;margin:12px auto"><div class=np><button class=o onclick="go('entry')">← ${t('back')}</button><div onclick="const b=event.target.closest('[data-a]');if(b)billAct(b.dataset.a)">${billBtns('')}</div></div><h2 style="text-align:center">${esc(SN())}</h2><p style="text-align:center"><b>${t('invoice')}</b><br><small>${esc(headLine(d))}</small></p><p><b>${esc(p.name)}</b> ${esc(p.phone||'')}</p><div class=w><table><thead><tr>${H().map(h=>'<th>'+h).join('')}<th class=np></tr></thead><tbody>${d.rows.map(y=>'<tr>'+cells(y).map(c=>'<td>'+esc(c)).join('')+`<td class=np><button class="s r" onclick="delR('${y.x.id}')">🗑</button></tr>`).join('')}</tbody><tfoot>${d.F.map(([n,v])=>`<tr><td colspan=5>${n}<td class=n>${money(v)}</tr>`).join('')}</tfoot></table></div></div>`};
buildBill=function(){const P=mkDoc(),d=billData(),p=billP();pHead(P,'🧾 '+t('invoice'),headLine(d));pSec(P,'👤 '+t('billTo'),'#0d6efd');partyBox(P,p);
 pTable(P,H().map((h,i)=>({h,w:[.3,.19,.13,.14,.1,.14][i],a:i?'r':undefined})),d.rows.map(y=>cells(y)),{foot:d.F.map(([l,v])=>({l,v:money(v)}))});
 return{P,name:`Quotation_${d.no||BD}_${p.name}.pdf`,msg:billMsg(p.name,billT(),BD),phone:p.phone}};
billMsg=(nm)=>{const d=billData();return `*${biz().name}*\n${t('invoice')}\n${headLine(d)}\n${nm}\n\n`+d.rows.map(y=>`• ${y.name} ${y.wt}: ${fmt(y.val)}`+(y.mk?` (+ ${fmt(y.mk)})`:'')).join('\n')+'\n\n'+d.F.map(([n,v])=>n+': '+money(v)).join('\n')};

/* orders / advance / repair */
function addOrder(){if(isRO())return;const name=sv('on');if(!name)return toast(t('needName'));put({id:uid(),type:'order',shop:cur,kind:g('ok'),name,phone:sv('op'),note:sv('ot'),adv:nv('oa'),due:sv('od'),date:today()});r()}
function doneOrder(id){const x=byId(id);x.done=x.done?0:1;put(x);r()}
const orderCard=()=>`<div class=card><h4>📋 ಆರ್ಡರ್ / ಮುಂಗಡ / ರಿಪೇರಿ</h4><div class=g><label>ವಿಧ<select id=ok><option>ಆರ್ಡರ್<option>ರಿಪೇರಿ</select></label><label>ಹೆಸರು<input id=on></label><label>ಮೊಬೈಲ್<input id=op type=tel></label><label>ವಿವರ / ತೂಕ<input id=ot></label><label>ಮುಂಗಡ ₹<input id=oa type=number></label><label>ಕೊಡುವ ದಿನ<input id=od type=date></label></div><button onclick=addOrder()>➕ ಸೇರಿಸಿ</button>${L('order').filter(x=>x.shop==cur).sort((a,b)=>(a.done||0)-(b.done||0)).map(x=>`<div class=li><span>${x.done?'✅ ':''}${esc(x.kind)} · <b>${esc(x.name)}</b> ${esc(x.phone)}<br><small>${esc(x.note)} · ₹${+x.adv||0} · ${esc(x.due)}</small></span><button class=s onclick="doneOrder('${x.id}')">${x.done?'↺':'✔'}</button><button class="s r" onclick="delR('${x.id}')">🗑</button></div>`).join('')}<small class=mu>ಮುಂಗಡ ವರದಿಯ cash ಲೆಕ್ಕಕ್ಕೆ ಸೇರುವುದಿಲ್ಲ.</small></div>`;

/* app PIN lock + privacy notice */
const PRIV='ಗಮನಿಸಿ: ಸಹಾಯ ಮತ್ತು ಬ್ಯಾಕಪ್‌ಗಾಗಿ, Premium sync ಮಾಡಿದ ನಿಮ್ಮ ಅಂಗಡಿಯ ಡೇಟಾವನ್ನು (ಗ್ರಾಹಕರ ಹೆಸರು, ಮೊಬೈಲ್, ವ್ಯವಹಾರ) SBM Admin ನೋಡಬಹುದು.\nPrivacy: the SBM admin can view shop data that you sync.';
const pinHash=p=>staffHash('app','lock',p);
async function setPin(){const p=prompt('ಹೊಸ PIN (4–8 ಅಂಕೆ). ಖಾಲಿ ಬಿಟ್ಟರೆ lock ತೆಗೆಯುತ್ತದೆ');if(p===null)return;if(!p){localStorage.removeItem('sbjPin');return toast('PIN lock ತೆಗೆಯಲಾಗಿದೆ')}if(!/^\d{4,8}$/.test(p))return toast('4–8 ಅಂಕೆ ಹಾಕಿ');localStorage.sbjPin=await pinHash(p);toast('PIN lock ಆನ್')}
function showLock(){if(!localStorage.sbjPin||document.getElementById('plock'))return;const i=el('input',{type:'password',inputMode:'numeric',placeholder:'PIN'}),w=el('div',{id:'plock'},el('h3',{textContent:'🔒 SBM Jewellery'}),i,
 el('button',{textContent:'ತೆರೆಯಿರಿ',onclick:async()=>{if(await pinHash(i.value)==localStorage.sbjPin)w.remove();else{i.value='';toast('ತಪ್ಪು PIN')}}}),
 el('button',{textContent:'PIN ಮರೆತಿದೆ (ಮತ್ತೆ ಲಾಗಿನ್)',onclick:()=>{if(confirm('ಮತ್ತೆ ಲಾಗಿನ್ ಆಗಬೇಕು. ಇಂಟರ್ನೆಟ್ ಇದೆಯೇ?')&&navigator.onLine){localStorage.removeItem('sbjPin');localStorage.removeItem('sbjLicense');location.reload()}}}));
 w.style.cssText='position:fixed;inset:0;z-index:2147483645;background:#f7efd2;color:#111;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center';document.body.append(w)}
showLock();document.addEventListener('visibilitychange',()=>{if(document.hidden)showLock()});
const _d=V.dash,_m=V.more;V.dash=function(){return _d()+orderCard()};V.more=function(){return _m()+`<div class=card><button onclick=setPin()>🔒 App PIN lock</button><p class=mu style="white-space:pre-line">${PRIV}</p><small class=mu>${localStorage.sbjSync?'ಕೊನೆಯ ಸರ್ವರ್ sync: '+esc(localStorage.sbjSync):''}</small></div>`};
setTimeout(()=>{if(!localStorage.sbjPriv&&localStorage.sbjLicense){alert(PRIV);localStorage.sbjPriv=1}},3000);
