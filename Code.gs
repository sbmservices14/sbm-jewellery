/** SBM Services License & Admin backend — Google Apps Script
 * Deploy as Web app: Execute as Me; access Anyone. Keep the spreadsheet/Drive private.
 * Set Script Properties ADMIN_USER and ADMIN_PASS before deployment. Never commit credentials.
 */
const CFG={SHEET:'SBM_Licenses',ROOT_FOLDER:'SBM Jewellery',SHOPS_FOLDER:'Shops',VERSION:'3.4',TZ:'Asia/Kolkata'};
let _book=null,_ADMIN_OK=false;
function ymd_(d){if(!d)return '';if(Object.prototype.toString.call(d)==='[object Date]')return isNaN(d.getTime())?'':Utilities.formatDate(d,CFG.TZ,'yyyy-MM-dd');return String(d).slice(0,10)}
function expEnd_(x){return new Date(ymd_(x)+'T23:59:59+05:30')}
function doGet(e){
  e = e || {};
  const p = e.parameter || {};
  const action = String(p.action || '');
  const cb = String(p.callback || '');
  let out;
  try { out=route_(action,p,null); } catch(err){out={ok:false,error:String(err.message||err)}}
  const body=JSON.stringify(out);
  if(cb && /^[A-Za-z_$][\w.$]{0,100}$/.test(cb)) return ContentService.createTextOutput(cb+'('+body+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e){
  let p={};try{p=JSON.parse((e.postData&&e.postData.contents)||'{}')}catch(_){return json_({ok:false,error:'Invalid JSON'})}
  try{return json_(route_(p.action||'',p,p))}catch(err){return json_({ok:false,error:String(err.message||err)})}
}
function json_(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON)}
function route_(a,p,body){
  if(a===''||a==='ping'){const st=settings_();return {ok:true,service:'SBM License Server',version:CFG.VERSION,time:new Date().toISOString(),clientId:googleClientId_(),googleReady:!!googleClientId_(),trialDays:trialDays_(st)}}
  if(a==='googleLogin')return googleLogin_(p);
  if(a==='adminShopData')return adminShopData_(p);
  if(a==='requestPayment')return requestPayment_(p);
  if(a==='adminMarkPaid')return adminMarkPaid_(p);
  if(a==='updateProfile')return updateProfile_(p);
  if(a==='verify')return verify_(p);
  if(a==='logout')return logout_(p);
  if(a==='sync'){const lk=LockService.getScriptLock();lk.waitLock(20000);try{return sync_(p)}finally{lk.releaseLock()}}
  if(a==='pull')return pull_(p);
  if(a==='adminLogin')return adminLogin_(p);
  if(a==='adminGoogle')return adminGoogle_(p);
  if(a==='adminLogout')return adminLogout_(p);
  if(a==='adminSaveShop')return adminSaveShop_(p);
  if(a==='metalRates')return metalRates_(p);
  if(a==='adminList')return adminList_(p);
  if(a==='adminCreateKey')return adminCreateKey_(p);
  if(a==='adminUpdate')return adminUpdate_(p);
  if(a==='adminAddShop')return adminAddShop_(p);
  if(a==='adminExtend')return adminExtend_(p);
  if(a==='adminResetDevices')return adminResetDevices_(p);
  if(a==='adminSettings')return adminSettings_(p);
  if(a==='adminSaveSettings')return adminSaveSettings_(p);
  if(a==='adminPayments')return adminPayments_(p);
  if(a==='adminApprovePayment')return adminApprovePayment_(p);
  if(a==='adminRejectPayment')return adminRejectPayment_(p);
  if(a==='staffLogin'||a==='staffSync'||a==='staffBill'||a==='staffBills')return staff_(a,p);
  if(a==='notices')return notices_(p);
  if(a==='adminNoticeAdd')return adminNoticeAdd_(p);
  if(a==='adminNoticeList')return adminNoticeList_(p);
  if(a==='adminNoticeDelete')return adminNoticeDelete_(p);
  throw new Error('Unknown action');
}
function book_(){if(_book)return _book;const pr=PropertiesService.getScriptProperties();const id=pr.getProperty('SBM_SHEET_ID');if(id){_book=SpreadsheetApp.openById(id);return _book}let b=null;try{b=SpreadsheetApp.getActiveSpreadsheet()}catch(_){}if(!b)b=SpreadsheetApp.create('SBM License Admin');let sh=b.getSheetByName(CFG.SHEET);if(!sh){sh=b.insertSheet(CFG.SHEET);sh.appendRow(['Shop ID','Shop Name','Owner Login','Phone','License Key','Plan','Status','Start Date','Expiry Date','Device Limit','Device IDs','Last Seen','Notes'])}pr.setProperty('SBM_SHEET_ID',b.getId());DriveApp.getFileById(b.getId()).moveTo(martRoot_());_book=b;return b}
function setup(){book_();sheet_();settingsSheet_();paymentSheet_();DriveApp.getRootFolder();(function(){const pr=PropertiesService.getScriptProperties();if(!pr.getProperty('ADMIN_USER')||!(pr.getProperty('ADMIN_PASS')||pr.getProperty('ADMIN_PIN')))throw new Error('Script Properties ನಲ್ಲಿ ADMIN_USER ಮತ್ತು ADMIN_PASS ಸೆಟ್ ಮಾಡಿ, ನಂತರ setup ಮತ್ತೆ Run ಮಾಡಿ')})();try{UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=setup-check',{muteHttpExceptions:true})}catch(e){}
if(!googleClientId_())Logger.log('WARNING: GOOGLE_CLIENT_ID is not set in Script Properties — customer Google login will not work until you add it.');
Logger.log('SETUP OK — sheet: '+book_().getUrl())}
function sheet_(){let b=book_(),s=b.getSheetByName(CFG.SHEET);if(!s){s=b.insertSheet(CFG.SHEET);s.appendRow(['Shop ID','Shop Name','Owner Login','Phone','License Key','Plan','Status','Start Date','Expiry Date','Device Limit','Device IDs','Last Seen','Notes','Address'])}if(s.getLastColumn()<16)s.getRange(1,14,1,3).setValues([['Address','GSTIN','Owner Name']]);return s}
function rowObj_(r){return {shopId:r[0],shopName:r[1],owner:r[2],phone:r[3],key:r[4],plan:r[5],status:r[6],start:ymd_(r[7]),expiry:ymd_(r[8]),limit:Number(r[9]||1),devices:r[10]?String(r[10]).split(',').filter(Boolean):[],lastSeen:r[11],notes:r[12],address:r[13],gst:r[14],person:r[15],edition:edition_(r)}}
function rows_(){let s=sheet_(),v=s.getDataRange().getValues();return v.slice(1).map((r,i)=>({row:i+2,data:rowObj_(r)}))}
function register_(p){let name=String(p.shopName||'').trim(),owner=String(p.owner||'').trim().toLowerCase(),phone=String(p.phone||'').replace(/\D/g,'').slice(-10),address=String(p.address||'').trim().slice(0,200);if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(owner)||phone.length!==10||address.length<5)throw new Error('Shop name, email, 10-digit mobile and address are mandatory');let lock=LockService.getScriptLock();lock.waitLock(10000);try{let all=rows_();if((owner&&all.some(x=>String(x.data.owner||'').toLowerCase()===owner))||(phone&&all.some(x=>String(x.data.phone||'').replace(/\D/g,'')===phone)))return {ok:false,status:'IDENTITY_EXISTS',message:'ಈ owner/mobile ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಲಾಗಿದೆ. ಹೊಸ Shop ID ಬೇಕಿದ್ದರೆ Admin ಮೂಲಕ ಪ್ರತ್ಯೇಕ ಅಂಗಡಿ ಸೇರಿಸಿ.'};let id=Utilities.getUuid();sheet_().appendRow([id,name,owner,phone,'','LIFETIME','PENDING','','',1,'','', 'Separate shop license; awaiting admin approval',address]);return {ok:true,status:'PENDING',shopId:id,message:'Registration submitted. Admin approval is required.'}}finally{lock.releaseLock()}}
function normKey_(k){return String(k||'').trim().toUpperCase().replace(/\s+/g,'')}
function find_(key){key=normKey_(key);if(!key)return undefined;const s=sheet_(),n=s.getLastRow()-1;if(n<1)return undefined;const c=s.getRange(2,5,n,1).createTextFinder(String(key)).matchEntireCell(true).matchCase(true).findNext();if(!c)return undefined;const row=c.getRow();return {row:row,data:rowObj_(s.getRange(row,1,1,17).getValues()[0])}}
function verify_(p,lockAlreadyHeld){
  const lk=lockAlreadyHeld?null:LockService.getScriptLock();
  if(lk)lk.waitLock(20000);
  try{
    const key=normKey_(p.key),device=String(p.device||'').trim();
    if(!key||!device||device.length>200)return {ok:false,status:'INVALID'};
    const f=find_(key);if(!f)return {ok:false,status:'INVALID'};
    const x=f.data;if(x.status!=='ACTIVE'&&x.status!=='EXPIRED')return {ok:false,status:x.status};
    const now=new Date(),exp=expEnd_(x.expiry);
    const old=x.status==='EXPIRED'||!!x.expiry&&(!isFinite(exp.getTime())||now>exp);
    const dev=x.devices;
    if(!dev.includes(device)){if(dev.length>=x.limit)return {ok:false,status:'DEVICE_LIMIT',limit:x.limit};dev.push(device);sheet_().getRange(f.row,11).setValue(dev.join(','));}
    sheet_().getRange(f.row,12).setValue(now);
    return {ok:!old,status:old?'EXPIRED':'ACTIVE',readOnly:old,person:x.person,shopId:x.shopId,shopName:x.shopName,owner:x.owner,phone:x.phone,address:x.address,gst:x.gst,plan:x.plan,edition:x.edition,expiry:x.expiry,deviceLimit:x.limit,devices:dev,serverTime:now.toISOString()};
  }finally{if(lk)lk.releaseLock()}
}
function sync_(p){let v=verify_({key:p.key,device:p.device},true);if(!v.ok)throw new Error('License '+v.status);if(v.edition!=='PREMIUM')throw new Error('Premium only');let data=p.data;if(!Array.isArray(data))throw new Error('Invalid data');writeShopDetails_(v);let file=shopFile_(v.shopId,v.shopName,true),old={data:[]};try{old=JSON.parse(file.getBlob().getDataAsString())}catch(_){}let m={};(old.data||[]).forEach(x=>{if(x&&x.id)m[x.id]=x});data.forEach(x=>{if(x&&x.id&&(!m[x.id]||Number(x.u||0)>=Number(m[x.id].u||0)))m[x.id]=x});let merged=Object.values(m);file.setContent(JSON.stringify({shopId:v.shopId,shopName:v.shopName,updated:new Date().toISOString(),data:merged}));return {ok:true,shopId:v.shopId,saved:data.length,total:merged.length}}
function pull_(p){let v=verify_({key:p.key,device:p.device});if(!v.ok&&!v.readOnly)return v;if(v.edition!=='PREMIUM')return {ok:true,data:[]};let file=shopFile_(v.shopId,v.shopName,false);if(!file)return {ok:true,data:[]};let j=JSON.parse(file.getBlob().getDataAsString());return {ok:true,shopId:v.shopId,data:j.data||[]}}
function adminLogin_(p){
  const pr=PropertiesService.getScriptProperties(),u=String(pr.getProperty('ADMIN_USER')||'').trim(),pw=pr.getProperty('ADMIN_PASS')||pr.getProperty('ADMIN_PIN');
  if(!u||!pw)throw new Error('Admin not configured: set ADMIN_USER and ADMIN_PASS in Script Properties');
  const c=CacheService.getScriptCache(),n=Number(c.get('adm_fail')||0),typed=String(p.adminUser||'').trim(),userOk=typed===u||typed.toLowerCase()===adminEmail_();
  if(userOk&&n>=5)throw new Error('Admin locked for 15 minutes (too many wrong passwords).');
  if(!(userOk&&String(p.adminPass||'')===pw)){Utilities.sleep(1200);if(userOk)c.put('adm_fail',String(n+1),900);throw new Error('Admin authentication failed');}
  if(n)c.remove('adm_fail');
  return adminSession_();
}
function adminEmail_(){return String(PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL')||'sbmservices14@gmail.com').trim().toLowerCase()}
function adminSession_(){
  const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');
  CacheService.getScriptCache().put('adm_session_'+token,'1',3600);
  return {ok:true,token:token,expiresIn:3600};
}
function adminGoogle_(p){
  if(googleVerify_(p.idToken).email!==adminEmail_())throw new Error('ಈ Google ಖಾತೆಗೆ Admin ಅನುಮತಿ ಇಲ್ಲ');
  return adminSession_();
}
function adminLogout_(p){const token=String(p.adminToken||'');if(token)CacheService.getScriptCache().remove('adm_session_'+token);return {ok:true};}
function admin_(p){
  if(_ADMIN_OK)return;
  const token=String(p.adminToken||'');
  if(!token||token.length>100||CacheService.getScriptCache().get('adm_session_'+token)!=='1')throw new Error('Admin session expired. Please log in again.');
}
function unlockAdmin(){CacheService.getScriptCache().remove('adm_fail');Logger.log('Admin lock cleared')}
function adminAddShop_(p){admin_(p);const r=register_(p);if(!r.ok)return r;const f=rows_().find(x=>x.data.shopId===r.shopId),out={ok:true,shopId:r.shopId,row:f.row};if(p.createKey){const k=adminCreateKey_({adminToken:p.adminToken,row:f.row,plan:'LIFETIME',limit:p.limit||1,days:p.days||365,notes:'Added by admin'});out.key=k.key;out.expiry=k.expiry}return out}
function adminExtend_(p){admin_(p);const s=sheet_(),row=Number(p.row);if(row<2||row>s.getLastRow())throw new Error('Invalid row');const rawDays=Number(p.days);if(!Number.isInteger(rawDays)||rawDays<1)throw new Error('Days must be a whole number greater than zero');const days=Math.min(3650,rawDays);const cur=ymd_(s.getRange(row,9).getValue());let base=cur?expEnd_(cur):new Date(),now=new Date();if(isNaN(base.getTime())||base<now)base=now;const end=new Date(base.getTime()+days*86400000);s.getRange(row,9).setValue(end);if(String(s.getRange(row,7).getValue())==='EXPIRED')s.getRange(row,7).setValue('ACTIVE');return {ok:true,expiry:ymd_(end)}}
function adminResetDevices_(p){admin_(p);const s=sheet_(),row=Number(p.row);if(row<2||row>s.getLastRow())throw new Error('Invalid row');const c=s.getRange(row,11);let list=String(c.getValue()||'').split(',').filter(Boolean);list=p.device?list.filter(x=>x!==String(p.device)):[];c.setValue(list.join(','));return {ok:true,devices:list}}
function adminList_(p){admin_(p);return {ok:true,shops:rows_().map(x=>({row:x.row,...x.data}))}}
function adminCreateKey_(p){admin_(p);let s=sheet_(),row=Number(p.row);if(row<2||row>s.getLastRow())throw new Error('Invalid row');let name=String(p.plan||'OFFLINE'),limitRaw=Number(p.limit||1),daysRaw=Number(p.days||(String(p.plan||'').toUpperCase()==='LIFETIME'?365:30));if(!Number.isInteger(limitRaw)||limitRaw<1||limitRaw>50)throw new Error('Device limit must be between 1 and 50');if(!Number.isInteger(daysRaw)||daysRaw<1||daysRaw>3650)throw new Error('Validity must be between 1 and 3650 days');let limit=limitRaw,days=daysRaw,key='SBM-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase(),start=new Date(),end=new Date(start.getTime()+days*86400000);s.getRange(row,5,1,9).setValues([[key,name,'ACTIVE',start,end,limit,'','',String(p.notes||'')]]);return {ok:true,key,expiry:ymd_(end)}}
// Shop owner edits own details. Email (login identity) is never changed here.
function updateProfile_(p){
  const lk=LockService.getScriptLock();lk.waitLock(20000);
  try{
    const v=verify_({key:p.key,device:p.device},true);if(!v.ok)throw new Error('License '+v.status);
    const f=find_(p.key),s=sheet_(),clean=(x,n)=>String(x||'').trim().replace(/^[=+@-]+/,'').slice(0,n);
    const shopName=clean(p.shopName,100),person=clean(p.person,100),address=clean(p.address,200),gst=clean(p.gst,20).toUpperCase(),phone=String(p.phone||'').replace(/\D/g,'').slice(-10);
    if(!person||!shopName||address.length<5)throw new Error('ಹೆಸರು, ಅಂಗಡಿ ಹೆಸರು ಮತ್ತು ವಿಳಾಸ ಕಡ್ಡಾಯ');
    if(!/^[6-9]\d{9}$/.test(phone))throw new Error('ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಹಾಕಿ');
    if(rows_().some(x=>x.row!==f.row&&String(x.data.phone||'').replace(/\D/g,'').slice(-10)===phone))throw new Error('ಈ ಮೊಬೈಲ್ ಬೇರೆ ಖಾತೆಯಲ್ಲಿದೆ');
    s.getRange(f.row,2).setValue(shopName);s.getRange(f.row,4).setValue(phone);s.getRange(f.row,14,1,3).setValues([[address,gst,person]]);
    return {ok:true,shopName:shopName,person:person,phone:phone,address:address,gst:gst};
  }finally{lk.releaseLock()}
}
function adminUpdate_(p){
  admin_(p);const s=sheet_(),row=Number(p.row);if(!Number.isInteger(row)||row<2||row>s.getLastRow())throw new Error('Invalid row');
  if(p.status!==undefined){const st=String(p.status);if(!['ACTIVE','SUSPENDED','PENDING'].includes(st))throw new Error('Invalid status');s.getRange(row,7).setValue(st);}
  if(p.expiry!==undefined){const d=String(p.expiry);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!isFinite(new Date(d+'T12:00:00+05:30').getTime()))throw new Error('Expiry must be YYYY-MM-DD');s.getRange(row,9).setValue(new Date(d+'T12:00:00+05:30'));}
  if(p.limit!==undefined){const lim=Number(p.limit);if(!Number.isInteger(lim)||lim<1||lim>50)throw new Error('Device limit must be between 1 and 50');s.getRange(row,10).setValue(lim);}
  if(p.shopName!==undefined){const v=String(p.shopName).trim().slice(0,100);if(!v)throw new Error('Shop name required');s.getRange(row,2).setValue(v);}
  const old=rowObj_(s.getRange(row,1,1,17).getValues()[0]),digits=x=>String(x||'').replace(/\D/g,'').slice(-10);
  if(p.owner!==undefined){const v=String(p.owner).trim().toLowerCase();if(!v&&old.owner)throw new Error('Email required');if(v&&v!==String(old.owner||'').toLowerCase()){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))throw new Error('Invalid email');if(rows_().some(x=>x.row!==row&&String(x.data.owner||'').toLowerCase()===v))throw new Error('Email already used by another shop');}s.getRange(row,3).setValue(v);}
  if(p.phone!==undefined){const v=digits(p.phone);if(!v&&old.phone)throw new Error('Mobile required');if(v&&v!==digits(old.phone)){if(!/^[6-9]\d{9}$/.test(v))throw new Error('Mobile must be 10 digits');if(rows_().some(x=>x.row!==row&&digits(x.data.phone)===v))throw new Error('Mobile already used by another shop');}s.getRange(row,4).setValue(v);}
  if(p.address!==undefined)s.getRange(row,14).setValue(String(p.address).trim().slice(0,200));
  if(p.person!==undefined)s.getRange(row,16).setValue(String(p.person).trim().slice(0,100));
  if(p.gst!==undefined){s.getRange(row,15).setValue(String(p.gst).trim().toUpperCase().slice(0,20));}
  if(p.plan!==undefined){if(!['TRIAL','PAID','RENEWED'].includes(p.plan))throw new Error('Invalid plan');s.getRange(row,6).setValue(p.plan)}if(p.notes!=null)s.getRange(row,13).setValue(String(p.notes).slice(0,1000));SpreadsheetApp.flush();return {ok:true,saved:rowObj_(s.getRange(row,1,1,17).getValues()[0])};
}
function adminCreateForSelected(){_ADMIN_OK=true;try{return adminCreateForSelected_impl()}finally{_ADMIN_OK=false}}
function adminCreateForSelected_impl(){let ui=SpreadsheetApp.getUi(),s=sheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a shop row first');return}let plan=ui.prompt('Plan','OFFLINE / DRIVE / PHONE_PC / FIVE_DEVICE',ui.ButtonSet.OK_CANCEL);if(plan.getSelectedButton()!==ui.Button.OK)return;let lim=ui.prompt('Device limit','1 to 50',ui.ButtonSet.OK_CANCEL);if(lim.getSelectedButton()!==ui.Button.OK)return;let days=ui.prompt('Validity in days','30',ui.ButtonSet.OK_CANCEL);if(days.getSelectedButton()!==ui.Button.OK)return;let out=adminCreateKey_({row:r,plan:plan.getResponseText(),limit:lim.getResponseText(),days:days.getResponseText()});ui.alert('License Key: '+out.key+'\nExpiry: '+out.expiry+'\nಈ Key ಅನ್ನು ಅಂಗಡಿಗೆ ಖಾಸಗಿಯಾಗಿ ಕಳುಹಿಸಿ.')}
function adminExtendSelected(){_ADMIN_OK=true;try{return adminExtendSelected_impl()}finally{_ADMIN_OK=false}}
function adminExtendSelected_impl(){let ui=SpreadsheetApp.getUi(),s=sheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a shop row first');return}let d=ui.prompt('ಹೊಸ Expiry Date','YYYY-MM-DD',ui.ButtonSet.OK_CANCEL);if(d.getSelectedButton()!==ui.Button.OK)return;let out=adminUpdate_({row:r,expiry:d.getResponseText()});ui.alert('Expiry updated')}
function adminSuspendSelected(){_ADMIN_OK=true;try{return adminSuspendSelected_impl()}finally{_ADMIN_OK=false}}
function adminSuspendSelected_impl(){let ui=SpreadsheetApp.getUi(),s=sheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a shop row first');return}adminUpdate_({row:r,status:'SUSPENDED'});ui.alert('License suspended')}
function adminReactivateSelected(){_ADMIN_OK=true;try{return adminReactivateSelected_impl()}finally{_ADMIN_OK=false}}
function adminReactivateSelected_impl(){let ui=SpreadsheetApp.getUi(),s=sheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a shop row first');return}adminUpdate_({row:r,status:'ACTIVE'});ui.alert('License active; expiry is unchanged')}


/* ===== SBM shop-based maintenance billing =====
   Each shop has its own license and tenant data. The stored expiry is enforced for
   every plan label (including LIFETIME); approved renewals extend that expiry.
   Maintenance is charged per SHOP, not per device. */
const SBM_BILLING={SETTINGS:'SBM_Settings',PAYMENTS:'SBM_Payment_Requests'};
function settingsSheet_(){let b=book_(),s=b.getSheetByName(SBM_BILLING.SETTINGS);if(!s){s=b.insertSheet(SBM_BILLING.SETTINGS);s.appendRow(['Key','Value']);[['dailyRate',2],['currency','INR'],['firstYearFree',true],['graceDays',0],['unpaidPolicy','LOCK'],['billingBasis','SHOP'],['monthlyDays',30],['yearlyDays',365],['allowManualPayment',true],['autoPayEnabled',false]].forEach(x=>s.appendRow(x))}return s}
function settings_(){let s=settingsSheet_(),v=s.getDataRange().getValues(),o={};v.slice(1).forEach(r=>{if(r[0])o[String(r[0])]=r[1]});return o}
function paymentSheet_(){let b=book_(),s=b.getSheetByName(SBM_BILLING.PAYMENTS);if(!s){s=b.insertSheet(SBM_BILLING.PAYMENTS);s.appendRow(['Request ID','Shop ID','Shop Name','Plan','Days','Amount INR','Method','Reference','Proof URL','Status','Created At','Reviewed At','Admin Note'])}return s}
function adminSettings_(p){admin_(p);return {ok:true,settings:settings_()}}
function adminSaveSettings_(p){
  admin_(p);const incoming=(p.settings&&typeof p.settings==='object')?p.settings:p;
  if(incoming.dailyRate!==undefined&&(!isFinite(Number(incoming.dailyRate))||Number(incoming.dailyRate)<0))throw new Error('Daily rate must be zero or greater');
  if(incoming.trialDays!==undefined&&(!Number.isInteger(Number(incoming.trialDays))||Number(incoming.trialDays)<1||Number(incoming.trialDays)>365))throw new Error('Trial days must be between 1 and 365');
  if(incoming.defaultLimit!==undefined&&(!Number.isInteger(Number(incoming.defaultLimit))||Number(incoming.defaultLimit)<1||Number(incoming.defaultLimit)>50))throw new Error('Default device limit must be between 1 and 50');
  if(incoming.graceDays!==undefined&&(!Number.isInteger(Number(incoming.graceDays))||Number(incoming.graceDays)<0||Number(incoming.graceDays)>365))throw new Error('Grace days must be between 0 and 365');
  const s=settingsSheet_(),v=s.getDataRange().getValues(),allowed=['dailyRate','firstYearFree','graceDays','allowManualPayment','autoPayEnabled','trialDays','defaultLimit','autoTrial'];
  allowed.forEach(k=>{if(incoming[k]!==undefined){let row=v.findIndex((r,i)=>i>0&&String(r[0])===k);if(row<0)s.appendRow([k,incoming[k]]);else s.getRange(row+1,2).setValue(incoming[k]);}});
  return {ok:true,settings:settings_()};
}
function adminPayments_(p){admin_(p);let s=paymentSheet_(),v=s.getDataRange().getValues();return {ok:true,payments:v.slice(1).map((r,i)=>({row:i+2,id:r[0],shopId:r[1],shopName:r[2],plan:r[3],days:r[4],amount:r[5],method:r[6],reference:r[7],proofUrl:r[8],status:r[9],createdAt:r[10],reviewedAt:r[11],note:r[12]}))}}
// One place that turns money into licence days (admin login, request approval and Sheet menu).
function applyPayment_(f,days){
  days=Number(days);if(!Number.isInteger(days)||days<1||days>3650)throw new Error('Days must be 1 to 3650');
  if(!f.data.key)throw new Error('ಮೊದಲು ಅಂಗಡಿಯನ್ನು Approve ಮಾಡಿ (license key ಇಲ್ಲ)');
  let base=f.data.expiry?expEnd_(f.data.expiry):new Date();const now=new Date();if(isNaN(base.getTime())||base<now)base=now;
  const end=new Date(base.getTime()+days*86400000),plan=['PAID','RENEWED'].includes(f.data.plan)?'RENEWED':'PAID',sh=sheet_();
  sh.getRange(f.row,6).setValue(plan);sh.getRange(f.row,9).setValue(end);
  if(f.data.status!=='SUSPENDED')sh.getRange(f.row,7).setValue('ACTIVE');
  return {plan:plan,expiry:ymd_(end),suspended:f.data.status==='SUSPENDED'};
}
function payText_(x,n){return String(x||'').trim().replace(/^[=+@-]+/,'').slice(0,n)}
function payAmount_(x){const n=Number(x);if(!(n>0&&n<=1000000))throw new Error('ಸರಿಯಾದ ಮೊತ್ತ ಹಾಕಿ');return n}
function adminMarkPaid_(p){admin_(p);const lk=LockService.getScriptLock();lk.waitLock(20000);try{
  const f=rows_().find(x=>x.row===Number(p.row));if(!f)throw new Error('Invalid row');
  const amount=payAmount_(p.amount),out=applyPayment_(f,p.days),now=new Date();
  paymentSheet_().appendRow([Utilities.getUuid(),f.data.shopId,f.data.shopName,out.plan,Number(p.days),amount,payText_(p.method,10),payText_(p.reference,60),'','APPROVED',now,now,'Added by admin']);
  return {ok:true,plan:out.plan,expiry:out.expiry,suspended:out.suspended};
}finally{lk.releaseLock()}}
// Shop owner sends payment details from inside the app; nothing changes until admin approves.
function requestPayment_(p){const lk=LockService.getScriptLock();lk.waitLock(20000);try{
  const v=verify_({key:p.key,device:p.device},true);if(!v.ok&&!v.readOnly)throw new Error('License '+v.status);
  const plan=String(p.plan),method=String(p.method),reference=payText_(p.reference,60);
  if(!['MONTHLY','YEARLY'].includes(plan)||!['UPI','CASH','BANK'].includes(method))throw new Error('Invalid plan or method');
  if(method!=='CASH'&&reference.length<6)throw new Error('UPI / Bank Reference (UTR) ಸಂಖ್ಯೆ ಹಾಕಿ');
  const amount=payAmount_(p.amount),s=paymentSheet_();
  if(s.getDataRange().getValues().some(r=>String(r[1])===String(v.shopId)&&r[9]==='PENDING'))throw new Error('ನಿಮ್ಮ ಹಿಂದಿನ request ಇನ್ನೂ Pending ಇದೆ');
  const st=settings_(),days=plan==='MONTHLY'?Number(st.monthlyDays||30):Number(st.yearlyDays||365);
  s.appendRow([Utilities.getUuid(),v.shopId,v.shopName,plan,days,amount,method,reference,'','PENDING',new Date(),'','']);
  return {ok:true};
}finally{lk.releaseLock()}}
function adminApprovePayment_(p){admin_(p);const lk=LockService.getScriptLock();lk.waitLock(20000);try{
  const s=paymentSheet_(),row=Number(p.row);if(row<2||row>s.getLastRow())throw new Error('Invalid payment row');
  const r=s.getRange(row,1,1,13).getValues()[0];if(String(r[9])!=='PENDING')throw new Error('Payment is already reviewed');
  const f=rows_().find(x=>String(x.data.shopId)===String(r[1]));if(!f)throw new Error('Shop license not found');
  const out=applyPayment_(f,r[4]);s.getRange(row,10,1,4).setValues([['APPROVED',new Date(),String(p.note||''),'']]);
  return {ok:true,shopId:r[1],plan:out.plan,expiry:out.expiry};
}finally{lk.releaseLock()}}
function adminMarkPaidSelected(){_ADMIN_OK=true;try{
  const ui=SpreadsheetApp.getUi(),r=sheet_().getActiveRange().getRow();if(SpreadsheetApp.getActiveSheet().getName()!==CFG.SHEET||r<2){ui.alert(CFG.SHEET+' sheet ನಲ್ಲಿ ಅಂಗಡಿ row ಆಯ್ಕೆ ಮಾಡಿ');return}
  const ask=(t,d)=>{const x=ui.prompt(t,d,ui.ButtonSet.OK_CANCEL);return x.getSelectedButton()===ui.Button.OK?x.getResponseText():null};
  const amount=ask('ಹಣ ಎಷ್ಟು (₹)?','');if(amount===null)return;const days=ask('ಎಷ್ಟು ದಿನ?','30 / 365');if(days===null)return;const ref=ask('UPI Reference / CASH','');if(ref===null)return;
  const o=adminMarkPaid_({row:r,amount:amount,days:days,method:/^cash$/i.test(ref)?'CASH':'UPI',reference:ref});ui.alert(o.plan+' · Expiry: '+o.expiry+(o.suspended?' · ಅಂಗಡಿ ಇನ್ನೂ SUSPENDED ಇದೆ':''));
}finally{_ADMIN_OK=false}}
function adminRejectSelectedPayment(){_ADMIN_OK=true;try{
  const ui=SpreadsheetApp.getUi(),r=paymentSheet_().getActiveRange().getRow();if(SpreadsheetApp.getActiveSheet().getName()!==SBM_BILLING.PAYMENTS||r<2){ui.alert('Payment row ಆಯ್ಕೆ ಮಾಡಿ');return}
  adminRejectPayment_({row:r});ui.alert('Rejected');
}finally{_ADMIN_OK=false}}
function adminRejectPayment_(p){admin_(p);const lk=LockService.getScriptLock();lk.waitLock(20000);try{let s=paymentSheet_(),row=Number(p.row);if(row<2||row>s.getLastRow())throw new Error('Invalid payment row');if(String(s.getRange(row,10).getValue())!=='PENDING')throw new Error('Payment is already reviewed');s.getRange(row,10,1,4).setValues([['REJECTED',new Date(),String(p.note||''),'']]);return {ok:true}}finally{lk.releaseLock()}}
function adminBillingMenu(){_ADMIN_OK=true;try{return adminBillingMenu_impl()}finally{_ADMIN_OK=false}}
function adminBillingMenu_impl(){let ui=SpreadsheetApp.getUi(),st=settings_(),rate=ui.prompt('Maintenance rate per shop per day (₹)',String(st.dailyRate||2),ui.ButtonSet.OK_CANCEL);if(rate.getSelectedButton()!==ui.Button.OK)return;adminSaveSettings_({settings:{dailyRate:Number(rate.getResponseText())}});ui.alert('Saved. Monthly = daily rate × 30; Yearly = daily rate × 365 per shop.')}
function adminApproveSelectedPayment(){_ADMIN_OK=true;try{return adminApproveSelectedPayment_impl()}finally{_ADMIN_OK=false}}
function adminApproveSelectedPayment_impl(){let ui=SpreadsheetApp.getUi(),s=paymentSheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a payment row first');return}let out=adminApprovePayment_({row:r});ui.alert('Approved. Shop '+out.shopId+' expiry: '+out.expiry)}
function adminApproveShop(){_ADMIN_OK=true;try{return adminApproveShop_impl()}finally{_ADMIN_OK=false}}
function adminApproveShop_impl(){const ui=SpreadsheetApp.getUi(),s=sheet_(),r=s.getActiveRange().getRow();if(r<2){ui.alert('Select a shop row first (click any cell in that shop row).');return}const st=String(s.getRange(r,7).getValue());if(st==='ACTIVE'&&ui.alert('This shop is already ACTIVE. Create a NEW key?',ui.ButtonSet.YES_NO)!==ui.Button.YES){return}const lim=ui.prompt('Device limit (how many phones/PCs for this shop)','1',ui.ButtonSet.OK_CANCEL);if(lim.getSelectedButton()!==ui.Button.OK)return;const days=ui.prompt('Free access days (365 = first year)','365',ui.ButtonSet.OK_CANCEL);if(days.getSelectedButton()!==ui.Button.OK)return;const out=adminCreateKey_({row:r,plan:'LIFETIME',limit:lim.getResponseText()||'1',days:days.getResponseText()||'365',notes:'Approved '+ymd_(new Date())});ui.alert('✅ APPROVED\nLicense Key: '+out.key+'\nExpiry: '+out.expiry+'\n\nSend this key privately to the shop owner (WhatsApp).')}
function onOpen(){SpreadsheetApp.getUi().createMenu('SBM Admin').addItem('✅ Approve selected shop (create key)','adminApproveShop').addSeparator().addItem('Initialize admin sheet','setup').addItem('📁 Arrange files in SBM Jewellery folder','organizeDrive').addSeparator().addItem('Create license for selected shop','adminCreateForSelected').addItem('Extend expiry for selected shop','adminExtendSelected').addItem('Suspend selected license','adminSuspendSelected').addItem('Reactivate selected license','adminReactivateSelected').addSeparator().addItem('Set shop renewal daily rate','adminBillingMenu').addItem('Approve selected payment request','adminApproveSelectedPayment').addItem('Reject selected payment request','adminRejectSelectedPayment').addItem('💰 Payment received (selected shop)','adminMarkPaidSelected').addToUi()}


/* ===== v3.0: Google login (verified server-side), automatic free trial, admin data viewer ===== */
function googleClientId_(){return String(PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID')||'').trim()}
function trialDays_(st){const n=Number((st||settings_()).trialDays);return Number.isInteger(n)&&n>=1&&n<=365?n:30}
function googleVerify_(idToken){
  const cid=googleClientId_();if(!cid)throw new Error('Google login is not configured: add GOOGLE_CLIENT_ID in Script Properties');
  idToken=String(idToken||'');if(idToken.length<50||idToken.length>6000)throw new Error('Invalid Google token. Please sign in again.');
  const r=UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(idToken),{muteHttpExceptions:true});
  if(r.getResponseCode()!==200)throw new Error('Google sign-in could not be verified. Please sign in again.');
  let j;try{j=JSON.parse(r.getContentText())}catch(_){throw new Error('Google sign-in could not be verified.')}
  if(j.aud!==cid)throw new Error('Google client mismatch: use the same Client ID in Script Properties and Google Cloud.');
  if(!/^(https:\/\/)?accounts\.google\.com$/.test(String(j.iss||'')))throw new Error('Invalid Google issuer');
  if(String(j.email_verified)!=='true'||!j.email)throw new Error('Your Google email is not verified.');
  if(Number(j.exp)*1000<Date.now())throw new Error('Google sign-in expired. Please sign in again.');
  return {email:String(j.email).trim().toLowerCase(),name:String(j.name||'')};
}
function googleLogin_(p){
  const g=googleVerify_(p.idToken),device=String(p.device||'').trim();
  if(g.email===adminEmail_())return {...adminSession_(),admin:true};
  if(!device||device.length>200)return {ok:false,status:'INVALID'};
  const lk=LockService.getScriptLock();lk.waitLock(25000);
  try{
    const all=rows_();let f=all.find(x=>String(x.data.owner||'').trim().toLowerCase()===g.email);
    if(!f){
      const shopName=String(p.shopName||'').trim().slice(0,100),phone=String(p.phone||'').replace(/\D/g,'').slice(-10),address=String(p.address||'').trim().slice(0,200);
      if(!shopName||phone.length!==10||address.length<5)return {ok:false,status:'NEW_USER',email:g.email,name:g.name};
      if(all.some(x=>String(x.data.phone||'').replace(/\D/g,'').slice(-10)===phone))return {ok:false,status:'IDENTITY_EXISTS',message:'ಈ ಮೊಬೈಲ್ ಈಗಾಗಲೇ ಬೇರೊಂದು ಖಾತೆಗೆ ನೋಂದಾಯಿಸಲಾಗಿದೆ. Admin ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ. / This mobile is already registered with another account. Contact the admin.'};
      const st=settings_(),id=Utilities.getUuid(),gst=String(p.gst||'').trim().toUpperCase().slice(0,20),person=String(p.person||'').trim().slice(0,100);
      if(String(st.autoTrial)==='false'){sheet_().appendRow([id,shopName,g.email,phone,'','TRIAL','PENDING','','',1,'','','Google signup; awaiting admin approval',address,gst,person]);return {ok:false,status:'PENDING',email:g.email}}
      const days=trialDays_(st),lim=Math.min(50,Math.max(1,Number(st.defaultLimit)||1)),key='SBM-'+Utilities.getUuid().replace(/-/g,'').slice(0,16).toUpperCase(),start=new Date(),end=new Date(start.getTime()+days*86400000);
      sheet_().appendRow([id,shopName,g.email,phone,key,'TRIAL','ACTIVE',start,end,lim,'','','Free trial '+days+' days via Google login',address,gst,person]);
      f={row:sheet_().getLastRow(),data:rowObj_(sheet_().getRange(sheet_().getLastRow(),1,1,17).getValues()[0])};
    }
    if(!f.data.key)return {ok:false,status:f.data.status||'PENDING'};
    // WhatsApp ತರಹ: Google ಸೈನ್-ಇನ್ ಆದ ಮಾಲೀಕರು ಒಪ್ಪಿದರೆ ಹಳೆಯ ಸಾಧನ ಲಾಗೌಟ್ ಆಗಿ ಈ ಸಾಧನ ಸೇರುತ್ತದೆ
    const x=f.data,dev=x.devices;
    if((x.status==='ACTIVE'||x.status==='EXPIRED')&&!dev.includes(device)&&dev.length>=x.limit){
      if(String(p.takeover)!=='1')return {ok:false,status:'DEVICE_IN_USE',limit:x.limit};
      const keep=dev.slice(dev.length-x.limit+1);keep.push(device);
      sheet_().getRange(f.row,11).setValue(keep.join(','));
    }
    const out=verify_({key:f.data.key,device:device},true);
    if(!out.ok&&!out.readOnly)return out;
    out.key=f.data.key;out.email=g.email;return out;
  }finally{lk.releaseLock()}
}
// ಲಾಗೌಟ್ ಮಾಡಿದಾಗ ಆ ಸಾಧನದ ಜಾಗ ಖಾಲಿ ಆಗುತ್ತದೆ
function logout_(p){
  const lk=LockService.getScriptLock();lk.waitLock(20000);
  try{
    const f=find_(p.key),device=String(p.device||'').trim();
    if(!f||!device)return {ok:false,status:'INVALID'};
    sheet_().getRange(f.row,11).setValue(f.data.devices.filter(d=>d!==device).join(','));
    return {ok:true};
  }finally{lk.releaseLock()}
}
function adminShopData_(p){
  admin_(p);const s=sheet_(),row=Number(p.row);
  if(!Number.isInteger(row)||row<2||row>s.getLastRow())throw new Error('Invalid row');
  const shop=rowObj_(s.getRange(row,1,1,17).getValues()[0]);
  let data=[],updated='';
  const file=shopFile_(shop.shopId,shop.shopName,false);if(file){try{const j=JSON.parse(file.getBlob().getDataAsString());data=j.data||[];updated=j.updated||''}catch(_){}}
  return {ok:true,shop:{shopId:shop.shopId,shopName:shop.shopName,owner:shop.owner,phone:shop.phone,address:shop.address,plan:shop.plan,status:shop.status,expiry:shop.expiry},updated:updated,data:data};
}


/* ===== Announcements: admin posts a notice for ALL shops or ONE shop; apps fetch it ===== */
const SBM_NOTICE='SBM_Notices';
function noticeSheet_(){const b=book_();let s=b.getSheetByName(SBM_NOTICE);if(!s){s=b.insertSheet(SBM_NOTICE);s.appendRow(['ID','Created','Target','Title','Message','Expiry','Status'])}return s}
function noticeRows_(){const v=noticeSheet_().getDataRange().getValues();return v.slice(1).map((r,i)=>({row:i+2,id:r[0],created:r[1],target:String(r[2]||'ALL'),title:r[3],message:r[4],expiry:r[5],status:r[6]})).filter(x=>x.id)}
function adminNoticeAdd_(p){
  admin_(p);
  const title=String(p.title||'').trim().slice(0,100),message=String(p.message||'').trim().slice(0,1000);
  if(!title||!message)throw new Error('Title and message are required');
  let target=String(p.target||'ALL');
  if(target!=='ALL'&&!rows_().some(x=>x.data.shopId===target))throw new Error('Shop not found');
  const days=Math.min(365,Math.max(1,parseInt(p.days,10)||30)),now=new Date();
  noticeSheet_().appendRow([Utilities.getUuid(),now,target,title,message,new Date(now.getTime()+days*86400000),'ACTIVE']);
  return {ok:true};
}
function adminNoticeList_(p){
  admin_(p);
  const shops={};rows_().forEach(x=>shops[x.data.shopId]=x.data.shopName);const now=Date.now();
  return {ok:true,notices:noticeRows_().filter(x=>x.status==='ACTIVE').reverse().slice(0,100).map(x=>({id:x.id,created:x.created,target:x.target,targetName:x.target==='ALL'?'ALL':(shops[x.target]||'?'),title:x.title,message:x.message,expiry:x.expiry,expired:new Date(x.expiry).getTime()<now}))};
}
function adminNoticeDelete_(p){
  admin_(p);
  const r=noticeRows_().find(x=>x.id===String(p.id||''));if(!r)throw new Error('Notice not found');
  noticeSheet_().getRange(r.row,7).setValue('DELETED');return {ok:true};
}
function notices_(p){
  const f=find_(p.key);if(!f||f.data.status!=='ACTIVE')return {ok:false};
  const sid=f.data.shopId,now=Date.now(),x=f.data;
  const list=noticeRows_().filter(n=>n.status==='ACTIVE'&&new Date(n.expiry).getTime()>now&&(n.target==='ALL'||n.target===sid)).reverse().slice(0,10).map(n=>({id:n.id,title:n.title,message:n.message,date:n.created}));
  return {ok:true,notices:list,shop:{person:x.person,shopName:x.shopName,owner:x.owner,phone:x.phone,address:x.address,gst:x.gst,plan:x.plan,expiry:x.expiry}};
}


/* ===== SBM Jewellery Drive folders: SBM Jewellery / Shops / <shop name> (<shop id>) ===== */
function childFolder_(parent,name){const it=parent.getFoldersByName(name);return it.hasNext()?it.next():parent.createFolder(name)}
function savedFolder_(prop){const id=PropertiesService.getScriptProperties().getProperty(prop);if(!id)return null;try{const f=DriveApp.getFolderById(id);return f.isTrashed()?null:f}catch(_){return null}}
function martRoot_(){let f=savedFolder_('SBM_JEWEL_FOLDER');if(!f){f=childFolder_(DriveApp.getRootFolder(),CFG.ROOT_FOLDER);PropertiesService.getScriptProperties().setProperty('SBM_JEWEL_FOLDER',f.getId())}return f}
function shopDir_(shopId,shopName){const prop='SHOPDIR_'+shopId;let f=savedFolder_(prop);if(f)return f;f=childFolder_(childFolder_(martRoot_(),CFG.SHOPS_FOLDER),String(shopName||'Shop').trim()+' ('+shopId+')');PropertiesService.getScriptProperties().setProperty(prop,f.getId());return f}
// Returns the shop's data file; a file still in the old SBM_Tenant_Data folder is moved, not copied.
function shopFile_(shopId,shopName,create){
  const dir=shopDir_(shopId,shopName),name='tenant_'+shopId+'.json';let it=dir.getFilesByName(name);
  if(it.hasNext())return it.next();
  const old=savedFolder_('SBM_DATA_FOLDER');
  if(old){it=old.getFilesByName(name);if(it.hasNext()){const file=it.next();file.moveTo(dir);return file}}
  return create?dir.createFile(name,'{}',MimeType.PLAIN_TEXT):null;
}
function writeShopDetails_(x){
  const text=[['Shop ID',x.shopId],['Shop Name',x.shopName],['Owner Name',x.person],['Owner Login',x.owner],['Phone',x.phone],['Address',x.address],['GSTIN',x.gst],['Plan',x.plan],['Expiry',x.expiry]].map(r=>r[0]+': '+(r[1]||'')).join('\n');
  const dir=shopDir_(x.shopId,x.shopName),it=dir.getFilesByName('shop_details.txt');
  if(!it.hasNext()){dir.createFile('shop_details.txt',text,MimeType.PLAIN_TEXT);return}
  const file=it.next();if(file.getBlob().getDataAsString()!==text)file.setContent(text);
}
// Run once from the Apps Script editor after updating: arranges the sheet and all existing shop data.
function organizeDrive(){
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    DriveApp.getFileById(book_().getId()).moveTo(martRoot_());
    let n=0;rows_().forEach(x=>{const s=x.data;if(!s.shopId)return;writeShopDetails_(s);shopFile_(s.shopId,s.shopName,false);n++});
    Logger.log('Done. Shops arranged: '+n+' | '+martRoot_().getUrl());
  }finally{lock.releaseLock()}
}

/* Staff: write-only access. No Google mail or Drive needed for staff. */
function staff_(a,p){
  const id=String(p.shopId||'').replace(/\s+/g,'').toLowerCase(),name=String(p.name||'').trim().toLowerCase(),c=CacheService.getScriptCache(),fk='st_'+id+'_'+name;
  if(Number(c.get(fk)||0)>=5)throw new Error('ಹೆಚ್ಚು ತಪ್ಪು ಪ್ರಯತ್ನ. 15 ನಿಮಿಷ ಬಿಟ್ಟು ಪ್ರಯತ್ನಿಸಿ');
  const lk=LockService.getScriptLock();lk.waitLock(20000);
  try{
    const x=(rows_().find(r=>String(r.data.shopId).toLowerCase()===id)||{}).data;
    if(!x||x.status!=='ACTIVE'||(x.expiry&&new Date()>expEnd_(x.expiry)))throw new Error('ಅಂಗಡಿ ಲೈಸೆನ್ಸ್ ಸಕ್ರಿಯವಿಲ್ಲ');
    if(x.edition!=='PREMIUM')throw new Error('ಸ್ಟಾಫ್ ಲಾಗಿನ್ Premium ನಲ್ಲಿ ಮಾತ್ರ');
    const file=shopFile_(x.shopId,x.shopName,false);if(!file)throw new Error('ಮಾಲೀಕರು ಮೊದಲು ಆನ್‌ಲೈನ್ ಸಿಂಕ್ ಮಾಡಬೇಕು');
    const j=JSON.parse(file.getBlob().getDataAsString()),D=j.data||[];
    const me=D.find(s=>s.type==='staff'&&!s.del&&String(s.name).toLowerCase()===name&&s.h===p.h);
    if(!me){c.put(fk,String(Number(c.get(fk)||0)+1),900);throw new Error('ಹೆಸರು ಅಥವಾ PIN ತಪ್ಪು. ಹೊಸದಾಗಿ ಸೇರಿಸಿದ್ದರೆ ಮಾಲೀಕರ ಆ್ಯಪ್ ಆನ್‌ಲೈನ್ sync ಆಗಿರಬೇಕು')}
    c.remove(fk);
    const shops=D.filter(s=>s.type==='shop'&&!s.del).map(s=>({id:s.id,name:s.name})),items=D.filter(s=>s.type==='jitem').map(s=>({k:s.k,name:s.name,base:s.base||'',del:s.del?1:0}));
    if(a==='staffLogin')return {ok:true,shopName:x.shopName,shops:shops,items:items};
    if(a==='staffBills')return {ok:true,shops:shops,items:items,rows:staffRows_(D,me)};
    if(a==='staffBill'){
      const done=[],bad={};let added=false;
      (Array.isArray(p.bills)?p.bills.slice(0,10):[]).forEach(b=>{
        const id=String(b&&b.id||'');if(!/^s_[\w-]{6,60}$/.test(id))return;
        if(D.some(d=>d.sbid===id)){done.push(id);return} // already received: never changed again by staff
        try{staffBill_(D,me,id,b.rows,shops).forEach(o=>D.push(o));done.push(id);added=true}catch(err){bad[id]=String(err.message||err)}
      });
      if(added){j.data=D;j.updated=new Date().toISOString();file.setContent(JSON.stringify(j))}
      return {ok:true,done:done,bad:bad};
    }
    const have={};D.forEach(d=>have[d.id]=1);const saved=[];
    (Array.isArray(p.data)?p.data.slice(0,200):[]).forEach(e=>{
      if(!e||!/^s_[\w-]+$/.test(e.id))return;
      saved.push(e.id);if(have[e.id])return;
      const o={id:e.id,type:'txn',dir:'S',party:'',by:name,u:Date.now(),disc:0,idisc:0};
      ['shop','date','wn','wp','item','brand','unit','mode','mt','pu','mkt','stn'].forEach(k=>o[k]=String(e[k]||'').slice(0,80));
      ['qty','price','amt','paid','mk','mkv','gstp','gstv','stw','str','stv','at'].forEach(k=>o[k]=Math.max(0,Number(e[k])||0));
      D.push(o);have[o.id]=1;
    });
    j.data=D;j.updated=new Date().toISOString();file.setContent(JSON.stringify(j));
    return {ok:true,saved:saved};
  }finally{lk.releaseLock()}
}

const STAFF_TEXT=['shop','date','wn','wp','item','brand','unit','mode','mt','pu','huid','stn','mkty','mkt','ogm','exid','exid2','bid'];
const STAFF_NUM=['qty','price','amt','gross','paid','idisc','xd','wst','gw','sw','metal','wv','stv','mkv','gstv','gstp','base','auto','mk','stw','str','disc','mkin','oga','adva','ogv','ogamt','osamt','at'];
const STAFF_SIGNED=['ro','iro','bro']; // round-off may be negative
// One submitted bill: checked as a whole, so it is saved completely or not at all.
function staffBill_(D,me,id,rows,shops){
  if(!Array.isArray(rows)||!rows.length||rows.length>60)throw new Error('rows');
  const today=Utilities.formatDate(new Date(),CFG.TZ,'yyyy-MM-dd'),seen={},now=Date.now();
  const bno=1+D.reduce((m,d)=>d.type==='txn'?Math.max(m,Number(d.bno)||0):m,0);
  let amt=0,paid=0,sales=0;
  const out=rows.map(e=>{
    const rid=String(e&&e.id||'');if(rid.indexOf(id+'_')!==0||!/^[\w-]+$/.test(rid)||seen[rid])throw new Error('id');seen[rid]=1;
    const dir=e.dir==='P'&&e.mode==='Exchange'?'P':'S',o={id:rid,type:'txn',dir:dir,party:'',by:me.name,staffId:me.id,sbid:id,u:now};
    STAFF_TEXT.forEach(k=>o[k]=String(e[k]==null?'':e[k]).replace(/[<>"`]/g,'').slice(0,100));
    STAFF_NUM.concat(STAFF_SIGNED).forEach(k=>{if(e[k]===undefined)return;const n=Number(e[k]);if(!isFinite(n)||Math.abs(n)>1e13||(n<0&&STAFF_SIGNED.indexOf(k)<0))throw new Error(k);o[k]=n});
    if(!shops.some(s=>s.id===o.shop))throw new Error('shop');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||o.date>today)throw new Error('date');
    if(dir==='S'){if(['Cash','QR','Bank'].indexOf(o.mode)<0||!o.item||!(o.amt>=0))throw new Error('item');amt+=o.amt;paid+=o.paid||0;sales++;o.bno=bno}
    return o;
  });
  if(!sales||paid<amt-0.05||paid>amt+0.05)throw new Error('payment');
  return out;
}
// A staff member sees only the sales they made themselves (as the owner has them now).
function staffRows_(D,me){
  const mine=d=>d.staffId?d.staffId===me.id:String(d.by||'').toLowerCase()===String(me.name).toLowerCase();
  const keep=['id','sbid','bno','at','type','dir'].concat(STAFF_TEXT,STAFF_NUM);
  return D.filter(d=>d.type==='txn'&&d.dir==='S'&&!d.del&&mine(d)).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,300).map(d=>{const o={};keep.forEach(k=>{if(d[k]!==undefined)o[k]=d[k]});return o});
}

// Column Q: PREMIUM / CLASSIC. Blank = Premium during trial, otherwise Classic.
function edition_(r){const e=String(r[16]||'').trim().toUpperCase();if(e==='PREMIUM'||e==='CLASSIC')return e;return String(r[5]).toUpperCase()==='TRIAL'?'PREMIUM':'CLASSIC'}
function adminSaveShop_(p){
  admin_(p);const lk=LockService.getScriptLock();lk.waitLock(20000);
  try{
    const s=sheet_(),row=Number(p.row),f=p.f||{};
    if(!Number.isInteger(row)||row<2||row>s.getLastRow()||String(s.getRange(row,1).getValue())!==String(p.shopId))throw new Error('ಪಟ್ಟಿ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ತೆರೆಯಿರಿ');
    const col={shopName:2,owner:3,phone:4,plan:6,status:7,start:8,expiry:9,limit:10,notes:13,address:14,gst:15,person:16,edition:17},out=[];
    Object.keys(col).forEach(k=>{
      if(f[k]===undefined)return;let v=String(f[k]).trim().slice(0,200);
      if(k==='status'&&!['ACTIVE','EXPIRED','SUSPENDED','PENDING'].includes(v))throw new Error('Invalid status');
      if(k==='edition'&&!['','CLASSIC','PREMIUM'].includes(v))throw new Error('Invalid edition');
      if(k==='limit'){v=Number(v);if(!Number.isInteger(v)||v<1||v>50)throw new Error('Device limit 1-50')}
      else if(k==='start'||k==='expiry'){if(!v)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))throw new Error('Date: YYYY-MM-DD');v=new Date(v+'T12:00:00+05:30')}
      else if(/^[=+@-]/.test(v))v="'"+v;
      out.push([col[k],v]);
    });
    out.forEach(o=>s.getRange(row,o[0]).setValue(o[1]));
    if(f.clearDevices)s.getRange(row,11).setValue('');
    return {ok:true};
  }finally{lk.releaseLock()}
}

// Automatic approximate Indian rate: international price (gold-api.com) + India import duty. Nobody types anything.
function metalRates_(p){
  const v=verify_({key:p.key,device:p.device});
  if(!v.ok||v.edition!=='PREMIUM')throw new Error('Premium only');
  const c=CacheService.getScriptCache(),hit=c.get('india_rates');if(hit)return JSON.parse(hit);
  const get=u=>JSON.parse(UrlFetchApp.fetch(u,{muteHttpExceptions:true}).getContentText());
  let usdInr=0;
  const gram=m=>{
    let j={};try{j=get('https://api.gold-api.com/price/'+m+'/INR')}catch(e){}
    let price=j.currency==='INR'?Number(j.price):0;
    if(!price){usdInr=usdInr||Number(get('https://open.er-api.com/v6/latest/USD').rates.INR);price=Number(get('https://api.gold-api.com/price/'+m).price)*usdInr}
    if(!(price>0))throw new Error('ದರ ಸಿಗಲಿಲ್ಲ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ');
    return price/31.1034768;
  };
  // import duty since 13-05-2026: gold, silver 15%; platinum 15.4%. Change here if the government changes it.
  const out={ok:true,rates:{gold:Math.round(gram('XAU')*1.15*10),silver:Math.round(gram('XAG')*1.15*1000),plat:Math.round(gram('XPT')*1.154*10),date:Utilities.formatDate(new Date(),'Asia/Kolkata','yyyy-MM-dd')}};
  c.put('india_rates',JSON.stringify(out),3600);return out;
}
