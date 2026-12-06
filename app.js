(()=>{'use strict';
const $=id=>document.getElementById(id), DBKEY='xc-fleet-db-v3', NOTESKEY='xc-fleet-notes-v2';
let db={units:[],classes:[]},notes={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nk=(u,v)=>v?`${u}::${v}`:u;
function say(t){$('settingsMessage').textContent=t}
function persistDb(){try{localStorage.setItem(DBKEY,JSON.stringify(db));return true}catch(e){say('Unable to save fleet data: device storage may be full.');return false}}
function persistNotes(){try{localStorage.setItem(NOTESKEY,JSON.stringify(notes));return true}catch(e){say('Unable to save notes: device storage may be full.');return false}}
async function start(){try{notes=JSON.parse(localStorage.getItem(NOTESKEY)||'{}')}catch(e){notes={}}
try{const saved=localStorage.getItem(DBKEY);if(saved)db=JSON.parse(saved);else{const r=await fetch('./fleet-register-seed.json');if(!r.ok)throw Error('Fleet data unavailable');db=await r.json()}}catch(e){$('results').innerHTML='<div class="empty">Fleet data could not be loaded. Reopen the app while online once, then try again.</div>';return}render();checkStorage()}
function render(){
const q=$('q').value.trim(),cl=$('classFilter').value,sort=$('sort').value;
let arr=db.units.filter(u=>(cl==='all'||u.classId===cl)&&(!q||[u.id,u.classId,u.status,...(u.vehicles||[]).flatMap(v=>[v.number,v.coach,v.type])].join(' ').includes(q)));
arr.sort((x,y)=>sort==='class'?(x.classId.localeCompare(y.classId)||x.id.localeCompare(y.id)):x.id.localeCompare(y.id));
$('resultLabel').textContent=`${arr.length} matching ${arr.length===1?'unit':'units'}`;$('unitCount').textContent=db.units.length;$('vehicleCount').textContent=db.units.reduce((n,u)=>n+(u.vehicles||[]).length,0);
if(!arr.length){$('results').innerHTML='<div class="empty">No matching fleet records found.</div>';return}
$('results').innerHTML=arr.map(u=>{const cls=db.classes.find(c=>c.id===u.classId)||{};const first=(u.vehicles||[]).some(v=>/first/i.test(v.type||''));const hasNotes=!!((notes[u.id]||'').trim()||(u.vehicles||[]).some(v=>(notes[nk(u.id,v.number)]||'').trim()));const info=[u.catering?.shop?'<img src="./icons/shop-symbol.png" alt="Shop" title="Shop service">':'',u.catering?.trolley?'<img src="./icons/trolley-symbol.png" alt="Trolley" title="Trolley service">':'',hasNotes?'<span class="info-emoji" title="Notes entered">📝</span>':'',u.livery==='Old XC'?'<span class="info-emoji" title="Old XC livery">◻️</span>':''].filter(Boolean).join('');return `<article class="unit" data-open-unit="${esc(u.id)}"><div class="unithead"><div><strong>${esc(u.id.slice(0,3)+' '+u.id.slice(3))}</strong><span class="sub">${esc(cls.name||`Class ${u.classId}`)} · ${u.cars||u.vehicles.length} vehicles</span>${info?`<span class="unit-info-icons" aria-label="Unit information">${info}</span>`:''}</div><span class="pill">View unit　›</span></div></article>`}).join('');
}
function openUnit(id){
const u=db.units.find(x=>x.id===id);if(!u)return;
const cls=db.classes.find(c=>c.id===u.classId)||{},title=cls.name||`Class ${u.classId} ‘Voyager’`;
const vehicles=(u.vehicles||[]).slice().sort((x,y)=>(x.position||99)-(y.position||99));
const catering=u.catering||{},livery=u.livery||'';
$('unitModalContent').innerHTML=`<div class="unit-hero"><h2>${esc(id.slice(0,3)+' '+id.slice(3))}</h2><p>${esc(title)}</p></div>
<div class="attribute-card"><h3>Vehicle formation</h3>${(Number(u.cars)||vehicles.length)===4?`<img class="four-car-guide" src="./coach_layout_4car_black_labels_icons.png" alt="Four-car Voyager coach layout guide">`:(Number(u.cars)||vehicles.length)===5?`<img class="four-car-guide" src="./coach_layout_5car_black_labels_icons.png" alt="Five-car Voyager coach layout guide">`:''}${vehicles.map(v=>{const key=nk(id,v.number),desc=(v.type||'Vehicle').replace(/Driving Motor First/i,'DMF').replace(/Driving Motor Standard/i,'DMSL').replace(/Motor Standard/i,'Motor Standard (MSL)');const first=/first/i.test(v.type||'');return `<details class="vehicle-line ${first?'first-class':''}"><summary><span class="vehicle-summary-main"><strong>${esc(v.coach?`Coach ${v.coach} · `:'')}${esc(v.number)}</strong><span class="vehicle-desc">${esc(desc)}</span></span><span class="vehicle-note-indicator">${(notes[key]||'').trim()?'📝 Notes saved':'＋ Add notes'}</span></summary><div class="vehicle-note-content"><div class="pvn-label">PVN · VEHICLE NOTES</div><div class="vehicle-note-display" data-vnote-display="${esc(key)}">${(notes[key]||'').trim()?`<p class="saved-note-text">${esc(notes[key])}</p><button type="button" class="note-edit-btn" data-edit-vnote="${esc(key)}">📝 Edit notes</button>`:`<p class="empty-note-text">No notes yet</p><button type="button" class="note-add-btn" data-add-vnote="${esc(key)}">➕ Add notes</button>`}</div></div></details>`}).join('')}</div>
<div class="attribute-card"><h3>Catering style</h3><div class="choice-row"><label><input type="checkbox" id="catTrolley" ${catering.trolley?'checked':''}> Trolley service</label><label><input type="checkbox" id="catShop" ${catering.shop?'checked':''}> Shop service</label></div></div>
<div class="attribute-card"><h3>Livery</h3><div class="choice-row"><label><input type="radio" name="livery" value="Old XC" ${livery==='Old XC'?'checked':''}> Old XC</label><label><input type="radio" name="livery" value="Refurbished" ${livery==='Refurbished'?'checked':''}> Refurbished</label></div></div>
<div class="attribute-card"><h3>Unit notes</h3><textarea class="unit-note-area" id="modalUnitNotes" placeholder="UNIT NOTES…">${esc(notes[id]||'')}</textarea></div>
<button class="gold popup-action" id="saveUnitDetails">Save unit details & notes</button>
<p class="note-status" id="modalSaveStatus">Changes are saved locally on this device.</p>`;
$('unitModalContent').querySelectorAll('[data-edit-vnote],[data-add-vnote]').forEach(btn=>{btn.onclick=()=>{const key=btn.dataset.editVnote||btn.dataset.addVnote,display=btn.closest('.vehicle-note-display');if(!display)return;const current=notes[key]||'';display.innerHTML=`<textarea class="vehicle-note-editor" data-modal-vnote="${esc(key)}" placeholder="Add notes…">${esc(current)}</textarea><div class="vehicle-note-actions"><button type="button" class="gold" data-save-vnote="${esc(key)}">Save</button><button type="button" class="note-cancel-btn" data-cancel-vnote="${esc(key)}">Cancel</button></div>`;const area=display.querySelector('textarea');area.focus();display.querySelector('[data-save-vnote]').onclick=()=>{notes[key]=area.value.trim();const ok=persistNotes();display.innerHTML=notes[key]?`<p class="saved-note-text">${esc(notes[key])}</p><button type="button" class="note-edit-btn" data-edit-vnote="${esc(key)}">📝 Edit notes</button>`:`<p class="empty-note-text">No notes yet</p><button type="button" class="note-add-btn" data-add-vnote="${esc(key)}">➕ Add notes</button>`;const next=display.querySelector('[data-edit-vnote],[data-add-vnote]');if(next)next.onclick=btn.onclick;const indicator=display.closest('.vehicle-line')?.querySelector('.vehicle-note-indicator');if(indicator)indicator.textContent=notes[key]?'📝 Notes saved':'＋ Add notes';$('modalSaveStatus').textContent=ok?'Vehicle notes saved on this device.':'Save failed. Check available device storage.';};display.querySelector('[data-cancel-vnote]').onclick=()=>{display.innerHTML=current?`<p class="saved-note-text">${esc(current)}</p><button type="button" class="note-edit-btn" data-edit-vnote="${esc(key)}">📝 Edit notes</button>`:`<p class="empty-note-text">No notes yet</p><button type="button" class="note-add-btn" data-add-vnote="${esc(key)}">➕ Add notes</button>`;const next=display.querySelector('[data-edit-vnote],[data-add-vnote]');if(next)next.onclick=btn.onclick;};};});$('unitOverlay').classList.remove('hidden');$('unitOverlay').setAttribute('aria-hidden','false');
const saveUnitLocal=()=>{notes[id]=$('modalUnitNotes').value;u.catering={trolley:$('catTrolley').checked,shop:$('catShop').checked};u.livery=document.querySelector('input[name="livery"]:checked')?.value||'';const ok=persistNotes()&&persistDb();$('modalSaveStatus').textContent=ok?'Saved automatically on this device.':'Save failed. Check available device storage.';};
$('modalUnitNotes').addEventListener('input',saveUnitLocal);
$('catTrolley').addEventListener('change',saveUnitLocal);$('catShop').addEventListener('change',saveUnitLocal);
$('unitModalContent').querySelectorAll('input[name="livery"]').forEach(el=>el.addEventListener('change',saveUnitLocal));
$('saveUnitDetails').onclick=()=>{vehicles.forEach(v=>{const key=nk(id,v.number),el=document.querySelector(`[data-modal-vnote="${CSS.escape(key)}"]`);if(el)notes[key]=el.value});saveUnitLocal();};
}
function closeUnit(){$('unitOverlay').classList.add('hidden');$('unitOverlay').setAttribute('aria-hidden','true')}
function setUnitStatus(id,msg){const e=document.querySelector(`[data-note-status="${CSS.escape(id)}"]`);if(e)e.textContent=msg;say(msg)}
function collectUnit(id){const u=db.units.find(x=>x.id===id);if(!u)return;const ue=document.querySelector(`[data-unote="${CSS.escape(id)}"]`);if(ue)notes[id]=ue.value;(u.vehicles||[]).forEach(v=>{const k=nk(id,v.number),e=document.querySelector(`[data-vnote="${CSS.escape(k)}"]`);if(e)notes[k]=e.value});persistNotes();return u}
async function saveToFiles(id){const u=collectUnit(id);if(!u)return;const content={unit:u.id,unitNote:notes[id]||'',vehicles:u.vehicles.map(v=>({vehicle:v.number,coach:v.coach,note:notes[nk(id,v.number)]||''}))};if(window.showDirectoryPicker){try{const root=await showDirectoryPicker({mode:'readwrite'}),fleet=await root.getDirectoryHandle('Fleet app',{create:true}),nd=await fleet.getDirectoryHandle('notes',{create:true}),ud=await nd.getDirectoryHandle(id,{create:true});const write=async(name,data)=>{const f=await ud.getFileHandle(name,{create:true}),w=await f.createWritable();await w.write(data);await w.close()};await write('UNIT.txt',`Fleet app\nUnit ${id}\n\n${content.unitNote}\n`);for(const v of content.vehicles)if(v.note)await write(`${v.vehicle}.txt`,`Fleet app\nUnit ${id}\nVehicle ${v.vehicle} · Coach ${v.coach}\n\n${v.note}\n`);setUnitStatus(id,`Saved in Files: Fleet app / notes / ${id}`);return}catch(e){if(e.name==='AbortError')return}}download(`${id}-notes.json`,JSON.stringify(content,null,2),'application/json');setUnitStatus(id,'Notes backup downloaded. Move it into Files / Fleet app / notes / '+id+'.')}
const BACKUP_HANDLE_DB='xc-fleet-backup-handle-v1';
function openHandleDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open(BACKUP_HANDLE_DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('handles');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function getBackupHandle(){const d=await openHandleDb();return new Promise((resolve,reject)=>{const r=d.transaction('handles').objectStore('handles').get('main');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})}
async function setBackupHandle(handle){const d=await openHandleDb();return new Promise((resolve,reject)=>{const tx=d.transaction('handles','readwrite');tx.objectStore('handles').put(handle,'main');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function saveBackup(){
  persistNotes();persistDb();
  const payload=JSON.stringify({db,notes,exportedAt:new Date().toISOString()},null,2);
  if(window.showSaveFilePicker){
    try{
      let handle=await getBackupHandle();
      if(handle){
        let permission=await handle.queryPermission({mode:'readwrite'});
        if(permission!=='granted')permission=await handle.requestPermission({mode:'readwrite'});
        if(permission!=='granted')handle=null;
      }
      if(!handle){
        handle=await showSaveFilePicker({suggestedName:'xc-fleet-lookup-backup.json',types:[{description:'XC Fleet Lookup backup',accept:{'application/json':['.json']}}]});
        await setBackupHandle(handle);
      }
      const writable=await handle.createWritable();await writable.write(payload);await writable.close();
      say('Backup saved. The same file will be updated next time.');
      return;
    }catch(e){if(e.name==='AbortError')return;say('File overwrite is unavailable here. Downloading a backup copy instead.');}
  }
  download('xc-fleet-lookup-backup.json',payload,'application/json');
  say('Backup downloaded. This browser cannot overwrite an existing download; choose the same file and replace it if prompted.');
}
function download(name,data,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function populateVehicleUnits(){const s=$('vehicleUnitSelect');if(!s)return;const old=s.value;s.innerHTML=db.units.slice().sort((x,y)=>x.id.localeCompare(y.id)).map(u=>`<option value="${esc(u.id)}">${esc(u.id)} · Class ${esc(u.classId)}</option>`).join('');if(db.units.some(u=>u.id===old))s.value=old}
function toggleSettings(){const p=$('settingsOverlay');if(!p)return;p.classList.toggle('hidden');p.setAttribute('aria-hidden',String(p.classList.contains('hidden')));if(!p.classList.contains('hidden')){checkStorage();populateVehicleUnits()}}
document.addEventListener('click',e=>{if(e.target.closest('#settingsBtn')){e.preventDefault();toggleSettings();return}const card=e.target.closest('[data-open-unit]');if(card){openUnit(card.dataset.openUnit);return}if(e.target.closest('#closeSettings'))toggleSettings();if(e.target.closest('#closeUnit'))closeUnit();});
$('unitOverlay').addEventListener('click',e=>{if(e.target===$('unitOverlay'))closeUnit()});
$('settingsOverlay').addEventListener('click',e=>{if(e.target===$('settingsOverlay'))toggleSettings()});
$('closeUnit').onclick=closeUnit;
$('addVehicleSettingsBtn').onclick=()=>{const id=$('vehicleUnitSelect').value,u=db.units.find(x=>x.id===id),num=$('settingsVehicleNumber').value.trim(),coach=$('settingsVehicleCoach').value.trim().toUpperCase(),pos=Number($('settingsVehiclePosition').value)||((u?.vehicles||[]).length+1),type=$('settingsVehicleType').value.trim();if(!u){say('Select a unit first.');return}if(!/^\\d{4,6}$/.test(num)){say('Enter a numeric vehicle number.');return}if(u.vehicles.some(v=>v.number===num)){say('That vehicle is already listed in this unit.');return}u.vehicles.push({number:num,coach,position:pos,type:type||'Vehicle',status:'user-added'});u.vehicles.sort((x,y)=>(x.position||99)-(y.position||99));u.cars=Math.max(Number(u.cars)||0,u.vehicles.length);if(!persistDb())return;$('settingsVehicleNumber').value='';$('settingsVehicleCoach').value='';$('settingsVehiclePosition').value='';$('settingsVehicleType').value='';render();populateVehicleUnits();say(`Vehicle ${num} added to ${id}.`)};
function checkStorage(){try{const test='xc-fleet-test-'+Date.now();localStorage.setItem(test,'ok');localStorage.removeItem(test);$('storageStatus').textContent=`Notes storage is available on this device. ${Object.keys(notes).length} saved note entries found.`;return true}catch(e){$('storageStatus').textContent='Notes storage unavailable. Check device browser storage settings.';return false}}
$('q').addEventListener('input',render);['classFilter','sort'].forEach(id=>$(id).addEventListener('change',render));$('clear').onclick=()=>{$('q').value='';$('classFilter').value='all';render();$('q').focus()};
$('checkStorage').onclick=()=>say(checkStorage()?'Notes storage check passed.':'Notes storage check failed.');
$('addUnitBtn').onclick=()=>{const id=$('addUnitId').value.trim(),cl=$('addUnitClass').value,cars=Number($('addUnitCars').value)|| (cl==='220'?4:5);if(!/^(220|221)\d{3}$/.test(id)){say('Enter a valid six-digit unit number.');return}if(db.units.some(u=>u.id===id)){say('That unit already exists.');return}db.units.push({id,classId:cl,cars,status:'User added',formationStatus:'User-added unit',vehicles:[]});if(!persistDb())return;$('addUnitId').value='';render();populateVehicleUnits();say(`Unit ${id} added. Add its vehicles here in Settings.`)};
$('exportBackup').onclick=saveBackup;$('topSaveBtn').onclick=saveBackup;
$('importBackup').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!x.db?.units||!x.notes)throw Error();db=x.db;notes=x.notes;persistDb();persistNotes();render();say('Fleet and notes backup restored.')}catch(err){say('That backup file is not valid.')}e.target.value=''};
$('refreshApp').onclick=async()=>{try{if('serviceWorker'in navigator){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.update()));}if('caches'in window){const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('xc-fleet-lookup')).map(k=>caches.delete(k)))}location.reload()}catch(e){location.reload()}};
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('copy',e=>e.preventDefault());document.addEventListener('cut',e=>e.preventDefault());document.addEventListener('selectstart',e=>e.preventDefault());
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));start();
})();