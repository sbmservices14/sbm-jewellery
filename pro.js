/* SBM Pro: GST, quotation & billing, old gold, orders, PIN lock, privacy */
const nv=i=>+((document.getElementById(i)||{}).value)||0,sv=i=>((document.getElementById(i)||{}).value||'').trim();
Object.assign(TR,{invoice:['ಕೊಟೇಶನ್ ಮತ್ತು ಬಿಲ್ಲಿಂಗ್','Quotation & Billing','कोटेशन और बिलिंग'],bill:['ಕೊಟೇಶನ್ / ಬಿಲ್ಲಿಂಗ್','Quotation / Billing','कोटेशन / बिलिंग'],brand:['ಲೋಹ / ಶುದ್ಧತೆ','Metal / Purity','धातु / शुद्धता'],qtyNote:['ತೂಕ × ದರ + ವೇಸ್ಟೇಜ್ + ಮೇಕಿಂಗ್ + ಕಲ್ಲು + GST (ಐಚ್ಛಿಕ)','Weight × rate + wastage + making + stone + GST (optional)','वज़न × भाव + वेस्टेज + मेकिंग + पत्थर + GST (वैकल्पिक)']});

/* item = metal + wastage + stone. Making charge and GST are applied once, on the whole bill */
const L3=(k,e,h)=>T3(k,e,h),OGM=m=>m=='ಬೆಳ್ಳಿ'?L3('ಹಳೆಯ ಬೆಳ್ಳಿ','Old silver','पुरानी चांदी'):L3('ಹಳೆಯ ಚಿನ್ನ','Old gold','पुराना सोना');
function parts(){const metal=r2(nv('q')*nv('pr'))||(!nv('q')?nv('am'):0),wv=r2(metal*nv('wst')/100),stv=r2(nv('stw')*nv('str')),base=r2(metal+wv+stv);return{metal,wv,stv,mkv:0,gstv:0,gstp:0,base,auto:base}}
calc=onQ=onP=function(){const p=parts();if(nv('q')&&nv('pr'))$('#am').value=p.auto||'';sumR()};
onA=function(){AMAN=0;sumR()};
const _ci=curItem;
curItem=function(){const o=_ci();if(!o)return o;const p=parts(),typed=nv('am')||p.auto,d=r2(typed-p.auto);let xd=0,ro=0;
 if(nv('q')){if(d<=-1)xd=-d;else ro=d}
 const idisc=idOf(p.base);if(idisc+xd>p.base){toast(t('badDisc'));return null}
 return Object.assign(o,p,{brand:'',price:nv('pr'),gross:typed,amt:typed,idisc,xd,ro,wst:nv('wst'),gw:nv('gw'),sw:nv('sw'),huid:sv('huid').toUpperCase()})};
function totals(items){const M=nv('bmk'),k=sv('bmkt')||'p',gp=nv('bgp'),sm=items.reduce((a,x)=>a+(x.metal||0),0);let ml=M;
 const mk=items.map((x,i)=>{if(k=='p')return r2((x.metal||0)*M/100);if(k=='g')return r2((+x.qty||0)*M);const v=i==items.length-1?r2(ml):r2(sm?M*(x.metal||0)/sm:M/items.length);ml-=v;return v});
 const pre=items.map((x,i)=>r2(x.base+mk[i]-(x.idisc||0)-(x.xd||0))),sub=r2(pre.reduce((a,v)=>a+v,0)),D=discOf(sub);
 const spread=v=>{let left=v;return pre.map((p,i)=>{const s=i==pre.length-1?r2(left):r2(sub?v*p/sub:0);left-=s;return s})};
 const calcRows=extra=>{const share=spread(D),ex=spread(extra);return items.map((x,i)=>{const tax=r2(pre[i]-share[i]-ex[i]),gstv=r2(tax*gp/100);return{base:r2(x.base+mk[i]),mkv:mk[i],mkin:M,mkty:k,gstp:gp,gstv,disc:r2((x.idisc||0)+(x.xd||0)+share[i]+ex[i]),iro:x.ro||0,bro:0,ro:x.ro||0,amt:r2(tax+gstv+(x.ro||0))}})};
 const sum_=R=>r2(R.reduce((a,x)=>a+x.amt,0));let rows=calcRows(0);const want=nv('bft');
 if(want){let d=r2(want-sum_(rows));if(d<=-1){rows=calcRows(r2(-d/(1+gp/100)));d=r2(want-sum_(rows))}const z=rows[rows.length-1];z.bro=d;z.ro=r2(z.ro+d);z.amt=r2(z.amt+d)}
 return{sub,D,rows,net:sum_(rows)}}
const ogValue=()=>r2(nv('ogw')*(1-nv('ogd')/100)*nv('ogr'));
sumR=function(){const e=$('#bsum');if(!e)return;const c=sv('it')&&nv('am')?curItem():0,items=[...(EDIT?[]:CART),...(c?[c]:[])];if(!items.length){e.innerHTML='';return}
 const T=totals(items),S=k=>r2(T.rows.reduce((a,x)=>a+x[k],0)),og=g('dir')=='S'?ogValue():0,adv=nv('bad'),due=r2(T.net-og-adv),line=(n,v)=>`<div class=li><span>${n}</span><b>${v}</b></div>`;
 e.innerHTML='<div class=note>'+line(L3('ಆಭರಣ ಮೌಲ್ಯ','Items value','आभूषण मूल्य'),fmt(r2(items.reduce((a,x)=>a+x.base,0))))+(S('mkv')?line(L3('ಮೇಕಿಂಗ್','Making','मेकिंग'),fmt(S('mkv'))):'')+(S('disc')?line(L3('ರಿಯಾಯಿತಿ','Discount','छूट'),'− '+fmt(S('disc'))):'')+(S('gstv')?line('CGST',fmt(S('gstv')/2))+line('SGST',fmt(S('gstv')/2)):'')+line(L3('ಒಟ್ಟು','Total','कुल'),fmt(T.net))+(og?line(OGM(sv('ogm')),'− '+fmt(og)):'')+(adv?line(L3('ಮುಂಗಡ','Advance','अग्रिम'),'− '+fmt(adv)):'')+((og||adv)?line(due<0?L3('ಗ್ರಾಹಕರಿಗೆ ವಾಪಸ್ ಕೊಡಿ','Refund to customer','ग्राहक को लौटाएँ'):L3('ಕೊಡಬೇಕಾದದ್ದು','Payable','देय'),fmt(Math.abs(due))):'')+'</div>'};
let ORD='';
saveE=function(go_){if(isRO())return toast(t('roNo'));const wp=g('pt')?'':sv('wp'),wn=g('pt')?'':sv('wn');
 if(go_&&wp&&!waNum(wp))return toast(L3('ಮೊಬೈಲ್ 10 ಅಂಕೆ ಹಾಕಿ','Enter a 10-digit mobile','10 अंकों का मोबाइल डालें'));
 const cu=curItem();if(cu===null)return;const items=EDIT?[]:[...CART];if(cu)items.push(cu);if(!items.length)return toast(t('needItem'));
 const dir=g('dir'),party=g('pt'),date=g('dt')||today(),md=g('md'),old=EDIT?byId(EDIT):null,T=totals(items);
 const O=old||{},ogm=old?O.ogm:sv('ogm'),ogw=old?O.ogw||0:nv('ogw'),ogd=old?O.ogd||0:nv('ogd'),ogr=old?O.ogr||0:nv('ogr'),ogv=old?O.ogv||0:dir=='S'?ogValue():0;
 const oga=Math.min(old?O.oga??ogv:ogv,T.net),adv=nv('bad');if(adv>r2(T.net-oga)+.009)return toast(L3('ಮುಂಗಡ ಬಿಲ್‌ಗಿಂತ ಹೆಚ್ಚು','Advance is more than the bill','अग्रिम बिल से ज़्यादा है'));
 const pv=sv('pd');if(md=='Partial'&&pv==='')return toast(t('needPaid'));
 const cash=pv===''?(md=='Pending'?0:r2(T.net-oga-adv)):r2(+pv);if(cash<0)return toast(t('badPaid'));const pd=r2(cash+oga+adv);
 if(pd<T.net-.009&&!party)return toast(t('needParty'));
 const bno=O.bno||(dir=='S'?1+Math.max(0,...L('txn').filter(x=>x.shop==cur).map(x=>+x.bno||0)):0),bid=old?O.bid||O.id:uid(),at=old?O.at:Date.now(),exid=old?O.exid:ogv?uid():'';
 if(old){old.del=2;put(old)}EDIT='';let rem=pd,ro_=oga,ra=adv;
 items.forEach((x,i)=>{const s=T.rows[i],p=i==items.length-1?rem:Math.min(s.amt,rem),a=r2(Math.min(p,ro_)),b=r2(Math.min(p-a,ra));rem=r2(rem-p);ro_=r2(ro_-a);ra=r2(ra-b);
  put({...x,...s,id:uid(),bid,at,bno,type:'txn',shop:cur,date,dir,party,wn,wp,mode:md,paid:p,oga:a,adva:b,ogv:i?0:ogv,ogm:i?'':ogm,ogw:i?0:ogw,ogd:i?0:ogd,ogr:i?0:ogr,exid:i?'':exid})});
 if(ogv&&!old)put({id:exid,bid:uid(),at,type:'txn',shop:cur,date,dir:'P',party,wn,wp,item:'ಹಳೆಯ '+ogm,mt:ogm,qty:ogw,unit:'g',price:ogr,amt:ogv,gross:ogv,paid:ogv,mode:'Exchange'});
 const o=ORD&&byId(ORD);if(o&&adv&&(wn==o.name||party)){o.st=2;put(o)}ORD='';
 CART=[];toast(t('saved'));r();
 const x0={party,wn,wp,date};if(dir=='S'&&(party||wn||wp)){if(go_=='wa')waBillNow(x0);else if(go_=='sh'){BP=party||'w:'+wk(x0);BD=date;shareDoc('bill')}}};
delR=function(id){ask(`<h3>${t('delQ')}</h3><p class=mu>${t('delNote')}</p>`,()=>{const x=byId(id),p=x.exid&&byId(x.exid);x.del=1;put(x);if(p){p.del=1;put(p)}r()})};

const _ai=addItem;addItem=function(){const n=CART.length;_ai();if(CART.length>n)['gw','sw','wst','huid'].forEach(i=>$('#'+i).value='')};
const openFolds=()=>document.querySelectorAll('.xfold').forEach(b=>b.openIf());
const _f=fillE;fillE=function(){_f();const x=byId(EDIT);if(!x)return;addFields();const put_=(i,v)=>{const e=$('#'+i);if(e)e.value=v||''};
 ['gw','sw','wst','huid'].forEach(i=>put_(i,x[i]));const legacy=!x.mkty;
 put_('bmkt',legacy?'r':x.mkty);put_('bmk',legacy||x.mkty=='r'?x.mkv:x.mkin);put_('bgp',x.gstp);put_('bft',legacy||x.bro?x.amt:'');put_('bad',x.adva);
 put_('dsv',r2((x.disc||0)-(x.idisc||0)-(x.xd||0))||'');if($('#dst'))$('#dst').value='a';
 if(legacy)calc();put_('pd',String(r2(x.paid-(x.oga||0)-(x.adva||0))));openFolds();sumR()};
function fld(box,id,text,type='number',opts){const i=opts?el('select',{id},...opts.map(([v,n])=>el('option',{value:v,textContent:n}))):el('input',{id,type,step:'any',min:0}),l=el('label',{},text,i);box.append(l);i.oninput=i.onchange=()=>{if((id=='gw'||id=='sw')&&nv('gw')){$('#q').value=Math.max(0,+(nv('gw')-nv('sw')).toFixed(3))||'';calc()}else if(id=='wst')calc();else sumR()};return l}
function fold(bar,name,els){let open=false;const show=()=>{els.forEach(e=>e.style.display=open?'':'none');b.textContent=(open?'− ':'+ ')+name},b=chip('',false,()=>{open=!open;show()});b.classList.add('xfold');b.openIf=()=>{if(els.some(e=>+e.querySelector('input,select').value||e.querySelector('input[type=text]')?.value)){open=true;show()}};show();bar.append(b)}
function addFields(){const d=$('#dir')&&$('#dir').closest('.g');if(!d||document.getElementById('gw'))return;
 const at=(o,...a)=>{const l=fld(d,...a);l.style.order=o;return l};
 const extra=[at(5,'gw',L3('Gross ತೂಕ (g)','Gross weight (g)','ग्रॉस वज़न')),at(5,'sw',L3('ಕಲ್ಲಿನ ತೂಕ (g)','Stone weight (g)','पत्थर वज़न')),at(8,'wst',L3('ವೇಸ್ಟೇಜ್ %','Wastage %','वेस्टेज %')),at(12,'huid','HUID','text')];
 const bar=el('div');bar.style.cssText='grid-column:1/-1;order:11;display:flex;gap:6px;flex-wrap:wrap';d.append(bar);fold(bar,L3('ತೂಕ ವಿವರ / HUID','Weight details / HUID','वज़न विवरण'),extra);
 ['mk','mkt','gp'].forEach(i=>{const e=$('#'+i);if(e)e.closest('label').style.display='none'});
 d.querySelectorAll('button').forEach(b=>{if(/^[+−] GST$/.test(b.textContent))b.style.display='none'});
 const top=sel=>{let e=d.querySelector(sel);while(e&&e.parentElement!==d)e=e.parentElement;return e};
 const acts=top('[onclick^="addItem"]');if(acts)acts.style.order=60;const wk_=top('#wn');if(wk_){wk_.style.gridColumn='1/-1';wk_.style.minWidth=0}
 d.querySelectorAll('#wn,#wp').forEach(i=>{i.style.width='100%';i.parentElement.style.minWidth=0});
 d.parentElement.querySelectorAll('[onclick^="ADV="],[onclick^="newCust"]').forEach(e=>e.style.display='none');
 const card=el('div',{className:'card'}),grid=el('div',{className:'g'}),xb=el('div');card.style.margin='10px 0';xb.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
 card.append(el('h4',{textContent:L3('ಪೂರ್ತಿ ಬಿಲ್: ಮೇಕಿಂಗ್ ಮತ್ತು GST','Whole bill: Making & GST','पूरा बिल: मेकिंग और GST')}),grid,xb);
 const pay=$('#md').closest('.card');pay.parentElement.insertBefore(card,pay);
 fld(grid,'bmk',L3('ಮೇಕಿಂಗ್ ಚಾರ್ಜ್','Making charge','मेकिंग चार्ज'));
 fld(grid,'bmkt',L3('ಮೇಕಿಂಗ್ ವಿಧ','Making type','मेकिंग प्रकार'),'',[['p','%'],['g','₹ / g'],['r',L3('₹ ಒಟ್ಟು','₹ total','₹ कुल')]]);
 fld(grid,'bgp',L3('GST % (ಮೇಕಿಂಗ್ ಸೇರಿ, ಐಚ್ಛಿಕ)','GST % (on making too, optional)','GST % (मेकिंग सहित)'));
 fld(grid,'bft',L3('ಅಂತಿಮ ಮೊತ್ತ (ಐಚ್ಛಿಕ)','Final total (optional)','अंतिम राशि (वैकल्पिक)'));
 if(g('dir')=='S'){fold(xb,L3('ಹಳೆಯ ಚಿನ್ನ / ಬೆಳ್ಳಿ ವಿನಿಮಯ','Old gold / silver exchange','पुराना सोना / चांदी'),
  [fld(grid,'ogm',L3('ಹಳೆಯ ಲೋಹ','Old metal','पुरानी धातु'),'',[['ಚಿನ್ನ',L3('ಚಿನ್ನ','Gold','सोना')],['ಬೆಳ್ಳಿ',L3('ಬೆಳ್ಳಿ','Silver','चांदी')]]),fld(grid,'ogw',L3('ಹಳೆಯ ತೂಕ (g)','Old weight (g)','पुराना वज़न')),fld(grid,'ogd',L3('ಕಡಿತ % (ಕರಗಿಸುವಿಕೆ)','Deduction % (melting)','कटौती %')),fld(grid,'ogr',L3('ಹಳೆಯ ದರ ₹/g','Old rate ₹/g','पुराना भाव'))]);
  fold(xb,L3('ಮುಂಗಡ ಹೊಂದಿಸಿ','Adjust advance','अग्रिम घटाएँ'),[fld(grid,'bad',L3('ಮುಂಗಡ ₹','Advance ₹','अग्रिम ₹'))])}}
new MutationObserver(addFields).observe(document.body,{childList:true,subtree:true});

/* quotation & billing: screen, PDF, WhatsApp */
function billData(){const T=billT(),s=k=>r2(T.reduce((a,x)=>a+(+x[k]||0),0)),gst=s('gstv'),ro=s('ro'),amt=s('amt'),paid=s('paid'),og=s('ogv'),oga=r2(T.reduce((a,x)=>a+(x.oga??Math.min(x.ogv||0,x.amt)),0)),adv=s('adva');
 const rows=T.map(x=>({x,name:[x.item,x.mt,x.pu,x.huid&&'HUID '+x.huid].filter(Boolean).join(' · '),wt:(x.gw?'G '+x.gw+' / S '+(x.sw||0)+' / N ':'')+qd(x),rate:rd(x),mk:r2((x.wv||0)+(+x.mkv||0)),st:+x.stv||0,val:x.base||r2(x.amt+(+x.disc||0))}));
 const F=[[L3('ಮೌಲ್ಯ','Value','मूल्य'),r2(rows.reduce((a,y)=>a+y.val,0))]];
 if(s('disc'))F.push([L3('ರಿಯಾಯಿತಿ','Discount','छूट'),-s('disc')]);if(gst)F.push(['CGST',r2(gst/2)],['SGST',r2(gst-r2(gst/2))]);if(ro)F.push(['Round-off',ro]);F.push([t('total'),amt]);
 T.filter(x=>x.ogv).forEach(x=>F.push([OGM(x.ogm)+` (${x.ogw}g × ₹${x.ogr}${x.ogd?' − '+x.ogd+'%':''})`,-x.ogv]));
 if(adv)F.push([L3('ಮುಂಗಡ','Advance','अग्रिम'),-adv]);F.push([t('paid'),r2(paid-oga-adv)],[t('balance'),r2(amt-paid)]);if(og>oga)F.push([L3('ಗ್ರಾಹಕರಿಗೆ ವಾಪಸ್','Refund to customer','ग्राहक को वापसी'),r2(og-oga)]);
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

/* orders, repair, advance: own page with home tile and export */
TR.hOrd=['ಆರ್ಡರ್ / ರಿಪೇರಿ','Order / Repair','ऑर्डर / रिपेयर'];
const kindN=x=>/repair|ರಿಪೇರಿ/.test(x.kind)?L3('ರಿಪೇರಿ','Repair','रिपेयर'):L3('ಆರ್ಡರ್','Order','ऑर्डर'),stOf=x=>x.st??(x.done?2:0),stN=x=>[L3('ಬಾಕಿ ಕೆಲಸ','Pending','लंबित'),L3('ಸಿದ್ಧ','Ready','तैयार'),L3('ಕೊಟ್ಟಾಯಿತು','Delivered','दिया गया')][stOf(x)];
const orders=()=>L('order').filter(x=>x.shop==cur).sort((a,b)=>stOf(a)-stOf(b)||String(a.due||'9').localeCompare(String(b.due||'9')));
function addOrder(){if(isRO())return toast(t('roNo'));const name=sv('on');if(!name)return toast(t('needName'));put({id:uid(),type:'order',shop:cur,kind:sv('ok'),name,phone:sv('op'),note:sv('ot'),wt:nv('ow'),est:nv('oe'),adv:nv('oa'),due:sv('od'),date:today(),st:0});toast(t('saved'));r()}
function nextOrder(id){const x=byId(id);x.st=(stOf(x)+1)%3;put(x);r()}
function addAdv(id){const v=+prompt(L3('ಹೆಚ್ಚುವರಿ ಮುಂಗಡ ₹','Extra advance ₹','अतिरिक्त अग्रिम ₹'));if(!(v>0))return;const x=byId(id);x.adv=r2((+x.adv||0)+v);put(x);r()}
function waOrder(id){const x=byId(id),n=waNum(x.phone);if(!n)return toast(L3('ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಇಲ್ಲ','No valid mobile number','मोबाइल नंबर नहीं'));waOpen(n,`*${biz().name}*\n${kindN(x)}: ${x.note||''}\n${stN(x)}\n${L3('ಮುಂಗಡ','Advance','अग्रिम')}: ${fmt(+x.adv||0)}`+(x.est?`\n${t('balance')}: ${fmt(x.est-x.adv)}`:'')+(x.due?'\n'+fd(x.due):''))}
function billOrder(id){const x=byId(id);CART=[];EDIT='';qa('S');setTimeout(()=>{ORD=id;$('#wn').value=x.name;$('#wp').value=x.phone||'';$('#bad').value=x.adv||'';openFolds();sumR()},80)}
const ordHead=()=>[t('date'),L3('ವಿಧ','Type','प्रकार'),L3('ಹೆಸರು / ಮೊಬೈಲ್','Name / Mobile','नाम / मोबाइल'),L3('ವಿವರ','Details','विवरण'),L3('ಅಂದಾಜು','Estimate','अनुमान'),L3('ಮುಂಗಡ','Advance','अग्रिम'),L3('ಸ್ಥಿತಿ','Status','स्थिति')];
const ordRow=x=>[fd(x.date),kindN(x),x.name+' '+(x.phone||''),(x.note||'')+(x.wt?' · '+x.wt+'g':'')+(x.due?' · '+fd(x.due):''),x.est||'',+x.adv||0,stN(x)];
function ordCsv(){const q=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';dl(new Blob(['\ufeff'+[ordHead(),...orders().map(ordRow)].map(a=>a.map(q).join(',')).join('\n')],{type:'text/csv'}),'Orders_'+today()+'.csv')}
function ordPdf(){const P=mkDoc();pHead(P,'📋 '+t('hOrd'),fd(today()));pTable(P,ordHead().map((h,i)=>({h,w:[.11,.09,.18,.27,.11,.11,.13][i]})),orders().map(x=>ordRow(x).map(String)),{});pFoot(P);dl(new Blob([pdfBytes(P.pages)],{type:'application/pdf'}),'Orders_'+today()+'.pdf')}
V.ord=()=>{const f=(id,n,type='text')=>`<label>${n}<input id=${id} type=${type}></label>`;return `<div class=card><h3>📋 ${t('hOrd')}</h3><div class=g><label>${ordHead()[1]}<select id=ok><option value=order>${L3('ಆರ್ಡರ್','Order','ऑर्डर')}<option value=repair>${L3('ರಿಪೇರಿ','Repair','रिपेयर')}</select></label>${f('on',L3('ಹೆಸರು','Name','नाम'))}${f('op',L3('ಮೊಬೈಲ್','Mobile','मोबाइल'),'tel')}${f('ot',ordHead()[3])}${f('ow',L3('ತೂಕ (g)','Weight (g)','वज़न (g)'),'number')}${f('oe',ordHead()[4]+' ₹','number')}${f('oa',ordHead()[5]+' ₹','number')}${f('od',L3('ಕೊಡುವ ದಿನ','Due date','देने की तारीख'),'date')}</div><button onclick=addOrder()>💾 ${t('save')}</button></div>
<div class=card><button onclick=ordCsv()>⬇️ Excel (CSV)</button> <button onclick=ordPdf()>⬇️ PDF</button>${orders().map(x=>`<div style="border-top:1px solid var(--bd);padding:8px 0"><b>${esc(x.name)}</b> · ${kindN(x)} · ${stN(x)}<br><small>${esc(x.note||'')} ${x.wt?x.wt+'g':''} · ${ordHead()[5]} ${fmt(+x.adv||0)}${x.est?' · '+t('balance')+' '+fmt(x.est-x.adv):''} ${x.due?'· '+fd(x.due):''}</small><br><button class=s onclick="nextOrder('${x.id}')">🔄</button> <button class=s onclick="addAdv('${x.id}')">➕₹</button> <button class=s onclick="waOrder('${x.id}')">💬</button> <button class=s onclick="billOrder('${x.id}')">🧾 ${t('bill')}</button> <button class="s r" onclick="delR('${x.id}')">🗑</button></div>`).join('')}</div>`};

/* app PIN lock + privacy notice */
const PRIV=()=>L3('ಗಮನಿಸಿ: ಸಹಾಯ ಮತ್ತು ಬ್ಯಾಕಪ್‌ಗಾಗಿ, Premium sync ಮಾಡಿದ ನಿಮ್ಮ ಅಂಗಡಿಯ ಡೇಟಾವನ್ನು (ಗ್ರಾಹಕರ ಹೆಸರು, ಮೊಬೈಲ್, ವ್ಯವಹಾರ) SBM Admin ನೋಡಬಹುದು.','Note: the SBM admin can view the shop data you sync (customer names, mobiles, transactions).','ध्यान दें: आपका sync किया डेटा SBM Admin देख सकता है।');
const pinHash=p=>staffHash('app','lock',p);
async function setPin(){const p=prompt(L3('ಹೊಸ PIN (4–8 ಅಂಕೆ). ಖಾಲಿ = lock ತೆಗೆ','New PIN (4–8 digits). Blank removes lock','नया PIN (4–8 अंक)'));if(p===null)return;if(!p){localStorage.removeItem('sbjPin');return toast(L3('PIN lock ತೆಗೆಯಲಾಗಿದೆ','PIN lock removed','PIN lock हटाया'))}if(!/^\d{4,8}$/.test(p))return toast(L3('4–8 ಅಂಕೆ ಹಾಕಿ','Enter 4–8 digits','4–8 अंक डालें'));localStorage.sbjPin=await pinHash(p);toast(L3('PIN lock ಆನ್','PIN lock on','PIN lock चालू'))}
function showLock(){if(!localStorage.sbjPin||document.getElementById('plock'))return;const i=el('input',{type:'password',inputMode:'numeric',placeholder:'PIN'}),w=el('div',{id:'plock'},el('h3',{textContent:'🔒 SBM Jewellery'}),i,
 el('button',{textContent:L3('ತೆರೆಯಿರಿ','Unlock','खोलें'),onclick:async()=>{if(await pinHash(i.value)==localStorage.sbjPin)w.remove();else{i.value='';toast(L3('ತಪ್ಪು PIN','Wrong PIN','गलत PIN'))}}}),
 el('button',{textContent:L3('PIN ಮರೆತಿದೆ (ಮತ್ತೆ ಲಾಗಿನ್)','Forgot PIN (log in again)','PIN भूल गए'),onclick:()=>{if(confirm(L3('ಮತ್ತೆ ಲಾಗಿನ್ ಆಗಬೇಕು. ಮುಂದುವರಿಯಲೇ?','You must log in again. Continue?','फिर लॉगिन करना होगा?'))&&navigator.onLine){localStorage.removeItem('sbjPin');localStorage.removeItem('sbjLicense');location.reload()}}}));
 w.style.cssText='position:fixed;inset:0;z-index:2147483645;background:#f7efd2;color:#111;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center';document.body.append(w)}
showLock();document.addEventListener('visibilitychange',()=>{if(document.hidden)showLock()});
const _d=V.dash,_m=V.more;V.dash=function(){const h=_d();return h.replace(/(<button class=tile[^>]*go\('pay'\)")/,m=>tile('📋','hOrd','#a5530b',"go('ord')")+m)};V.more=function(){return _m()+`<div class=card><button onclick=setPin()>🔒 App PIN lock</button><p class=mu style="white-space:pre-line">${PRIV()}</p><small class=mu>${localStorage.sbjSync?L3('ಕೊನೆಯ sync: ','Last sync: ','आखिरी sync: ')+esc(localStorage.sbjSync):''}</small></div>`};
setTimeout(()=>{if(!localStorage.sbjPriv&&localStorage.sbjLicense){alert(PRIV());localStorage.sbjPriv=1}},3000);
