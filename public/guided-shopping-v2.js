import {createDraftSaver} from './shopping-drafts.js?v=finish-1';
import {openSuggestionReview} from './purchase-suggestions-ui.js?v=1';
import {mountShoppingCatalog} from './shopping-catalog.js?v=material-variants-20261016';
import {selectedSummary} from './shopping-picker-core.js?v=material-variants-20261016';
import {estimateList,money,supplierName} from './purchasing-core.js?v=library-1';
import {shoppingPhoto} from './central-catalog-v1.js?v=purchase-suggestions-1';
// Guided Shopping v1: isolated UI; persistence is provided by the existing app.
export const PRESETS = [
 ['panel','Panel replacement','eletrica',['Compatible panel and cover','Breakers by circuit','Entry connectors','Circuit identification'],['Existing and new manufacturer/model','Circuits and poles; reused items']],
 ['service','New service / upgrade','eletrica',['Approved meter socket / meter-main','Disconnect / panel specified by the design','Service conductors','Grounding / bonding','Supports and accessories'],['Overhead or underground; utility requirements','Voltage, phases and specified capacity; distances']],
 ['subpanel','Subpanel','eletrica',['Subpanel and cover','Compatible feeder breaker','Specified feeder','Bars and accessories','Identification'],['Source panel and subpanel specifications','Feeder route and configuration']],
 ['circuit','Dedicated circuit','eletrica',['Compatible breaker','Specified cable / conductors','Junction box','Receptacle or disconnect','Connectors'],['Equipment and nameplate/manual data','Circuit count; endpoint; route']],
 ['devices','Receptacles and switches','eletrica',['Receptacles by type','Switches / controls by type','Cover plates by box','New boxes','Connectors / pigtails'],['Replacement or new installation; quantity by type','Gangs; location; protection and controls']],
 ['recessed','Recessed lights','eletrica',['Recessed luminaires','Housing / trim if not included','Compatible control / dimmer','Specified cable','Connectors / boxes'],['Quantity and model; ceiling; location','Included accessories; layout and routes']],
 ['led','Retrofit LED','eletrica',['Compatible LED kit / luminaire','Driver if required','Connectors','Labels / adapters'],['Existing luminaire and ballast/driver models','Quantity; full replacement or kit; control']],
 ['hvac','Mini-split / HVAC','eletrica',['Breaker specified by the nameplate/manual','Specified cable / conductors','Disconnect','Whip and connectors','Interconnection when in scope'],['Model; nameplate; MCA/MOCP when available','Units; route; items included by supplier']],
 ['ev','EV charger','eletrica',['Charger when supplied','Compatible breaker','Specified cable / conductors','Receptacle if specified','Mounting / accessories'],['Model/manual; hardwired or receptacle','Assessed capacity; adjusted current; route']],
 ['data','Data / Cat6','eletrica',[],['Endpoints and route; category and termination']],
 ['solar','Solar','eletrica',[],['Design; specified equipment and connections']],
 ['fire','Fire alarm devices','fire',['Compatible devices by type','Bases / backboxes if not included','Specified fire alarm cable','Modules specified by the design','Identification'],['Panel, model, protocol; addition or replacement','Quantity by type; compatibility; circuits and routes']]
].map(([id,name,cat,names,questions])=>({id:'guided-v1-'+id,name,cat,version:1,questions,items:names.map(name=>({name,cat,unit:'un',qty:null,obs:'Specify product and quantity; remove items that do not apply.'}))}));

export function pipeBars(length,barLength,margin=0){
 if(!Number.isFinite(length)||length<=0||!Number.isFinite(barLength)||barLength<=0||!Number.isFinite(margin)||margin<0)throw Error('Enter positive dimensions and a valid margin.');
 return Math.ceil(length*(1+margin/100)/barLength);
}
export function validateItems(items){
 if(!items.length)throw Error('Add at least one material.');
 items.forEach(i=>{if(!String(i.name||'').trim()||!String(i.unit||'').trim()||!Number.isFinite(Number(i.qty))||i.qty===null||i.qty===''||Number(i.qty)<=0)throw Error('Check the name, unit and positive quantity of every item.');});
}
const displayUnit=u=>u==='un'?'ea':u==='barra'?'stick':u||'ea';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=v=>JSON.parse(JSON.stringify(v));

export const USE_LABELS=PRESETS.map(p=>({id:p.id.replace('guided-v1-',''),name:p.name}));
const SERVICE_SPECIFIC={
 panel:/panel|painel|load.?center|breaker|disjuntor|ground.?bar|stick/i,
 service:/meter|medidor|service.?entrance|weatherhead|mast|ground.?rod|bond|aterr/i,
 subpanel:/sub.?panel|feeder|load.?center|ground.?bar|stick/i,
 circuit:/breaker|disjuntor|junction|disconnect|receptacle|tomada/i,
 devices:/outlet|receptacle|tomada|switch|interruptor|plate|placa|pigtail|gfci|afci|dimmer/i,
 recessed:/recess|downlight|trim|housing|dimmer/i,
 led:/led|driver|ballast|lamp|retrofit/i,
 hvac:/disconnect|whip|mini.?split|hvac|air.?condition/i,
 ev:/charger|carregador|evse|nema.?14.?50|nema.?6.?50|receptacle.*50|tomada.*50/i,
 data:/cat.?6|cat.?5|keystone|patch|rj.?45|ethernet|data|network/i,
 solar:/solar|photovoltaic|pv.?wire|mc.?4|inverter|microinverter/i,
 fire:/smoke|heat.?detector|strobe|horn|speaker|pull.?station|module|m[oó]dulo|fire|alarm|annunciator|booster|bps|mmf|sgrk|monitor/i
};
const ELECTRICAL_SHARED=/wire|cable|cabo|conduit|emt|connector|conector|bushing|bucha|coupling/i;
export function materialUses(m){
 if(Array.isArray(m.guidedUses))return [...new Set(m.guidedUses.filter(id=>USE_LABELS.some(u=>u.id===id)))];
 if(m.isTask||!m.name)return [];
 const text=[m.name,m.sku,m.subcategory].filter(Boolean).join(' ');
 if(m.cat==='fire'||SERVICE_SPECIFIC.fire.test(text))return ['fire'];
 const ids=Object.keys(SERVICE_SPECIFIC).filter(id=>id!=='fire'&&SERVICE_SPECIFIC[id].test(text));
 if(ELECTRICAL_SHARED.test(text))ids.push('service','subpanel','circuit','recessed','hvac','ev');
 if(/breaker|disjuntor/i.test(text))ids.push('subpanel','circuit','hvac','ev');
 return [...new Set(ids)];
}
export function suggestedMaterials(materials,services){
 const ids=[...new Set(services.flatMap(s=>s.useIds||[s.id.replace('guided-v1-','')]))];
 const rank=m=>ids.reduce((n,id)=>n+(SERVICE_SPECIFIC[id]?.test(m.name+' '+(m.sku||''))?10:1),0);
 return materials.filter(m=>!m.isTask&&m.active!==false&&m.status!=='inactive'&&m.name&&materialUses(m).some(id=>ids.includes(id))).sort((a,b)=>rank(b)-rank(a)||a.name.localeCompare(b.name));
}
export function catalogItem(m){return {name:m.name,matId:m.id,cat:m.cat||'geral',unit:m.unit||'un',qty:1,obs:'',bought:false,boughtAt:null};}
export function installGuidedShopping(host){
 let draft=null,busy=false,dialog=null,showSuggestions=()=>{},draftStatus=null,retryDraft=null;
 const status=text=>{if(draftStatus)draftStatus.textContent=text;if(retryDraft)retryDraft.hidden=!text.includes('failed');};
 const local=d=>{if(d&&host.userId()&&(!d.draftOwnerUid||d.draftOwnerUid===host.userId()))try{localStorage.setItem(key(),JSON.stringify(d));}catch{status('Device storage full · keep this page open until cloud save completes.');}};
 const saver=createDraftSaver({save:(...args)=>host.saveDraft(...args),local,status});
 const key=()=> 'guided-shopping-v3:'+host.userId();
 const persist=()=>{if(draft&&host.userId()){if(draft.draftOwnerUid&&draft.draftOwnerUid!==host.userId())return;draft.draftOwnerUid=host.userId();if(!draft.draftId)draft.draftId='draft-'+crypto.randomUUID();saver.schedule(draft);}};
 const stored=()=>localStorage.getItem(key())||sessionStorage.getItem(key());
 const error=e=>host.notify(e.message||'Could not save. Try again.','e');
 const close=async()=>{if(busy)return;document.getElementById('purchase-suggestions-dialog')?.remove();persist();try{await saver.flush();}catch(e){error(e);}dialog?.remove();dialog=null;draftStatus=null;};
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 function btn(text,action,primary=false){const b=el('button',text,primary?'gs-btn gs-primary':'gs-btn');b.type='button';b.onclick=action;return b;}
 function styles(){if(document.getElementById('gs-styles'))return;const s=el('style');s.id='gs-styles';s.textContent=`
 .gs-overlay{position:fixed;inset:0;z-index:900;background:#000b;overflow:auto;padding:12px;display:flex;align-items:flex-start;justify-content:center}
 .gs-draft-status{font-size:12px;color:var(--ok,#6dca95);margin:8px 0}.gs-selected{background:var(--sur,#292929)}.gs-selected summary{font-weight:700}.gs-picked-scroll{max-height:38vh;overflow:auto;overscroll-behavior:contain}@media(min-width:1000px){.gs-picked-scroll{max-height:55vh}}.gs-workspace{display:grid;gap:14px;align-items:start}.gs-browse{min-width:0}.gs-picked-name{font-weight:700}.gs-picked .gs-details{margin:6px 0}.gs-selected .gs-picked{margin:8px 0}.gs-checkout{position:sticky;bottom:0;background:var(--bg,#1a1c1e);padding:12px 0;border-top:1px solid var(--bdr,#444);z-index:2}.gs-manual-shortcut{margin:8px 0}@media(min-width:1000px){.gs-panel{max-width:1200px!important}.gs-workspace{grid-template-columns:minmax(0,1.25fr) minmax(300px,1fr)}.gs-selected{position:sticky;top:12px;max-height:78vh;overflow:auto;order:2}.gs-browse{order:1}}
 .gs-panel{background:var(--bg,#1a1c1e);color:var(--txt,#fff);border:1px solid var(--bdr,#444);border-radius:16px;width:100%;max-width:920px;min-width:0;padding:16px;margin:10px 0 40px;font-family:inherit}
 .gs-panel *{box-sizing:border-box}.gs-panel h2{font-size:22px;margin:0}.gs-panel h3{font-size:16px;margin:12px 0}
 .gs-head,.gs-actions,.gs-tabs,.gs-line{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.gs-head{justify-content:space-between;margin-bottom:14px}
 .gs-btn{background:var(--sur2,#333);color:var(--txt,#fff);border:1px solid var(--bdr,#555);border-radius:10px;min-height:44px;padding:10px 14px;font-family:inherit;font-size:13px;cursor:pointer}.gs-primary{background:var(--elec,#ef9f27);color:#171717;font-weight:700}.gs-btn:disabled{opacity:.5}
 .gs-flow{font-size:12px;color:var(--elec,#ef9f27);margin:8px 0 14px}.gs-selected-badge{color:var(--ok,#4ade80);font-size:12px;font-weight:700}.gs-checkout{position:sticky;bottom:0;background:var(--bg,#1a1c1e);border-top:1px solid var(--bdr,#555);padding:10px 0 calc(10px + env(safe-area-inset-bottom));z-index:2}.gs-checkout .gs-muted{margin:4px 0}.gs-summary{font-size:13px;font-weight:700;margin-right:auto}.gs-browse .gs-stepper{flex-wrap:wrap}.gs-card-body .gs-stepper input{width:64px}.gs-selected{scroll-margin-top:20px} .gs-muted{color:var(--mut,#aaa);font-size:12px;line-height:1.5;margin:8px 0}.gs-label{display:block;font-size:12px;margin:10px 0}.gs-input{display:block;width:100%;min-width:0;background:var(--sur,#292929);color:var(--txt,#fff);border:1px solid var(--bdr,#555);border-radius:9px;padding:11px;margin-top:5px;font:inherit;font-size:14px}
 .gs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.gs-card{min-width:0;border:1px solid var(--bdr,#555);border-radius:12px;background:var(--sur,#292929);overflow:hidden;display:flex;flex-direction:column}.gs-card.selected{border:2px solid var(--elec,#ef9f27)}
 .gs-photo{height:116px;background:#f6f6f6;display:flex;align-items:center;justify-content:center;position:relative;color:#777}.gs-photo img{width:100%;height:100%;object-fit:contain;padding:7px}.gs-photo span{font-size:32px}.gs-card-body{padding:10px;display:flex;flex-direction:column;gap:7px;flex:1}.gs-name{font-size:13px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.gs-code{font-size:10px;color:var(--mut,#aaa);overflow-wrap:anywhere}
 .gs-check{display:flex;gap:8px;align-items:center;cursor:pointer;font-size:13px;min-height:38px}.gs-check input{width:20px;height:20px;accent-color:var(--elec,#ef9f27);flex-shrink:0}
 .gs-picked{display:flex;gap:10px;border:1px solid var(--bdr,#555);border-radius:12px;padding:10px;margin:10px 0;background:var(--sur,#292929);min-width:0}.gs-picked-photo{width:62px;height:62px;flex-shrink:0;border-radius:8px;overflow:hidden}.gs-picked-body{flex:1;min-width:0}.gs-stepper{display:flex;gap:6px;align-items:center;margin-top:8px}.gs-stepper input{width:74px;margin:0;text-align:center;padding:9px}.gs-stepper button{min-width:40px;padding:8px}.gs-stepper .gs-unit{font-size:12px;overflow-wrap:anywhere}
 .gs-details{border:1px solid var(--bdr,#555);border-radius:10px;padding:10px;margin:12px 0;min-width:0}.gs-details summary{cursor:pointer;font-size:13px;min-height:26px}.gs-empty{padding:22px 10px;text-align:center;color:var(--mut,#aaa);font-size:13px}.gs-mode{padding:18px;text-align:left;flex:1;min-width:220px}.gs-mode strong{display:block;font-size:16px;margin-bottom:6px}.gs-mode small{font-size:12px;line-height:1.5;display:block}
 @media(min-width:640px){.gs-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.gs-photo{height:145px}}`;
 document.head.append(s);}
 function modal(title){styles();dialog?.remove();dialog=el('div',undefined,'gs-overlay');dialog.id='guided-shopping-dialog';const box=el('section',undefined,'gs-panel');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title);const head=el('div',undefined,'gs-head');head.append(el('h2',title),btn('Close',close));box.append(head);dialog.append(box);document.body.append(dialog);return box;}
 function field(box,label,value,change,type='text'){const l=el('label',label,'gs-label');const i=el(type==='textarea'?'textarea':'input',undefined,'gs-input');if(type!=='textarea')i.type=type;i.value=value??'';if(type==='number'){i.min='0';i.step='any';}i.oninput=()=>{change(i.value);persist();};l.append(i);box.append(l);return i;}
 function select(box,label,value,options,change){const l=el('label',label,'gs-label');const s=el('select',undefined,'gs-input');s.innerHTML=options.map(([v,n])=>`<option value="${esc(v)}">${esc(n)}</option>`).join('');s.value=value||'';s.onchange=()=>{change(s.value);persist();};l.append(s);box.append(l);return s;}
 function photo(m,cls='gs-photo'){const wrap=el('div',undefined,cls+' gs-photo');const fallback=el('span',m?.cat==='fire'?'🔥':'🧰');fallback.setAttribute('aria-label','No photo');wrap.append(fallback);if(m?.photoUrl&&/^https:\/\//i.test(m.photoUrl)){const img=el('img');img.src=m.photoUrl;img.alt=m.name;img.loading='lazy';fallback.hidden=true;img.onerror=()=>{img.remove();fallback.hidden=false;};wrap.append(img);}return wrap;}
 const materials=()=>host.materials().filter(m=>!m.isTask&&m.active!==false&&m.status!=='inactive'&&m.name);
 async function start(mode){try{await saver.flush();}catch(e){error(e);return;}draft={name:'',note:'',projectId:host.projectId()||'',mode,items:[],services:[],answers:{},reviewed:false};persist();if(mode==='guided')choose();else editor();}
 function launch(){if(!host.userId()){host.notify('Sign in to create lists.','e');return;}const box=modal('How would you like to build your list?');const actions=el('div',undefined,'gs-actions');
 const guided=btn('',()=>start('guided'),true);guided.classList.add('gs-mode');guided.append(el('strong','By work type'),el('small','Choose the work and select products from your library.'));
 const custom=btn('',()=>start('custom'));custom.classList.add('gs-mode');custom.append(el('strong','Choose materials myself'),el('small','Start empty, use the library or add items manually.'));actions.append(btn('Finish list · guided by room',async()=>{await close();window.finishPlanner.launch();},true));actions.append(guided,custom);actions.append(btn('↩ Reuse a previous list',previousLists));box.append(actions);
 if(stored())box.append(btn('Continue draft',()=>{try{draft=JSON.parse(stored());editor();}catch{error(Error('Invalid draft. Create a new list.'));}}));}
 function previousLists(){const box=modal('Reuse a previous list');box.append(el('p','Create a new purchase using the same materials, including manual items. The original purchase is preserved.','gs-muted'));let term='';const rows=el('div');field(box,'Search previous lists','',v=>{term=v;render();});box.append(rows);
 function render(){rows.replaceChildren();const lists=(host.lists?.()||[]).filter(l=>!['template','draft','archivedDraft'].includes(l.listType)&&l.name.toLowerCase().includes(term.toLowerCase())).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));lists.forEach(l=>{const items=host.items(l.id);const card=el('div',undefined,'gs-details');card.append(el('strong',l.name),el('p',`${items.length} materials · ${host.projects().find(p=>p.id===l.projectId)?.name||'Standalone list'}`,'gs-muted'),btn('Use this list',()=>reuse(l.id),true));rows.append(card);});if(!lists.length)rows.append(el('p','No previous lists found.','gs-empty'));}render();}
 async function reuse(id){try{await saver.flush();}catch(e){error(e);return;}const l=host.list(id);if(!l)return;draft={name:l.name+' · new purchase',note:l.note||'',items:host.items(id).filter(i=>!i.matId||materials().some(m=>m.id===i.matId)).map(({id,listId,createdAt,bought,boughtAt,...i})=>({...copy(i),bought:false,boughtAt:null})),services:(l.guidedServices||[]).map(s=>copy(host.templates().find(t=>t.id===s.id)||s)),answers:copy(l.guidedAnswers||{}),projectId:host.projectId()||l.projectId||'',mode:l.guidedMode||'custom',reviewed:false};editor();}
 function classify(m,after){const box=modal('Classify material uses');box.append(photo(m),el('h3',m.name),el('p','Select the work types for this product. These tags guide suggestions; check specifications before purchasing.','gs-muted'));const selected=new Set(materialUses(m));USE_LABELS.forEach(u=>{const label=el('label',undefined,'gs-check');const cb=el('input');cb.type='checkbox';cb.checked=selected.has(u.id);cb.onchange=()=>cb.checked?selected.add(u.id):selected.delete(u.id);label.append(cb,el('span',u.name));box.append(label);});const actions=el('div',undefined,'gs-actions');actions.append(btn('Back',()=>editor()),btn('Save classification',async()=>{if(busy)return;try{busy=true;await host.saveMaterialUses(m.id,[...selected]);m.guidedUses=[...selected];host.notify('Classification saved in the library.','s');busy=false;editor();}catch(e){error(e);busy=false;}},true));box.append(actions);}
 function choose(){const box=modal('What work will you do?');box.append(el('p','Select one or more templates, then choose materials.','gs-muted'));const source=host.templates();const rows=source.length?source:PRESETS;const grid=el('div',undefined,'gs-grid');
 rows.forEach(p=>{const card=el('label',undefined,'gs-card gs-card-body');const line=el('div',undefined,'gs-check');const cb=el('input');cb.type='checkbox';cb.setAttribute('aria-label',p.name);cb.checked=draft.services.some(s=>s.id===p.id);if(cb.checked)card.classList.add('selected');cb.onchange=()=>{if(cb.checked)draft.services.push(copy(p));else draft.services=draft.services.filter(s=>s.id!==p.id);card.classList.toggle('selected',cb.checked);persist();};line.append(cb,el('span',p.name));card.append(line,el('small',p.ownerUid?'Your custom template':'Starter template · you choose the products','gs-muted'));grid.append(card);});box.append(grid,btn('Choose materials →',()=>{
 if(!draft.services.length){host.notify('Select at least one work type.','e');return;}
 draft.services.filter(p=>p.ownerUid).forEach(p=>(p.items||[]).forEach(i=>{const m=materials().find(m=>m.id===i.matId);if(i.matId&&!m)return;if(!draft.items.some(old=>i.matId?old.matId===i.matId:old.name===i.name))draft.items.push({...copy(i),...(m?{name:m.name,cat:m.cat,unit:m.unit||i.unit||'un'}:{}),id:null,bought:false,boughtAt:null});}));
 if(!draft.name)draft.name=draft.services.map(p=>p.name).join(' + ');persist();editor();},true));}
 function editor(){
  draft.answers=draft.answers||{};draft.picker=draft.picker||{tab:draft.mode==='guided'?'suggested':'library',term:'',category:'all',supplier:'',limit:24};
  const box=modal(draft.editId?'Edit shopping list':'Build shopping list');
  draftStatus=el('p',draft.draftRevision?'Draft saved':'Draft saves automatically when you add the first item.','gs-draft-status');draftStatus.setAttribute('role','status');draftStatus.setAttribute('aria-live','polite');retryDraft=btn('Retry draft save',()=>{persist();saver.flush().catch(error);});retryDraft.hidden=true;box.append(draftStatus,retryDraft);
  box.append(el('p',draft.mode==='guided'?'Work selected → Choose materials → Review and save':'Choose materials → Review and save','gs-flow'));
  const setup=el('details',undefined,'gs-details');setup.open=!draft.name;
  setup.append(el('summary',draft.name||'List name and project'));field(setup,'List name',draft.name,v=>{draft.name=v;});
  select(setup,'Project',draft.projectId,[['','Standalone list'],...host.projects().map(p=>[p.id,p.name])],v=>draft.projectId=v);
  select(setup,'Buy from (optional)',draft.supplier||'',[['','Choose later'],...[...new Set(materials().flatMap(m=>(m.suppliers||[]).map(s=>supplierName(s.name))))].sort().map(n=>[n,n])],v=>{draft.supplier=v;resetReview();refreshCatalog();renderPicked();});
  field(setup,'List notes',draft.note,v=>draft.note=v,'textarea');
  if(draft.mode==='guided')setup.append(btn('Change work type',()=>{persist();choose();}));
  draft.services.forEach(p=>(p.questions||[]).forEach((q,k)=>field(setup,q,draft.answers[p.id+':'+k],v=>draft.answers[p.id+':'+k]=v)));
  box.append(setup);
  const estimate=el('p','','gs-muted');
  const updateEstimate=()=>{const e=estimateList(draft.items,host.materials(),draft.supplier||'');estimate.textContent=(e.missing?'Partial estimate: ':'Estimated subtotal: ')+money(e.subtotal)+' before tax'+(e.missing?' · '+e.missing+' item(s) without a confirmed dated price.':'')+' Reference prices; confirm with supplier.';};
  let refreshCatalog=()=>{},reviewCheck;
  const summary=el('span','','gs-summary');
  const selected=el('details',undefined,'gs-details gs-selected');selected.open=true;const selectedTitle=el('summary');selected.append(selectedTitle);const picked=el('div',undefined,'gs-picked-scroll');selected.append(picked);
  const resetReview=()=>{selected.open=true;draft.reviewed=false;if(reviewCheck)reviewCheck.checked=false;const s=selectedSummary(draft.items);summary.textContent=s.count+' '+(s.count===1?'material':'materials')+(s.incomplete?' · '+s.incomplete+' need a quantity':'');selectedTitle.textContent='Your list · '+s.count+' materials — review quantities and notes';updateEstimate();persist();};
  function renderPicked(){picked.replaceChildren();const stats=selectedSummary(draft.items);selectedTitle.textContent='Your list · '+stats.count+' materials — review quantities and notes';summary.textContent=stats.count+' '+(stats.count===1?'material':'materials')+' · '+draft.items.slice(-2).map(i=>i.name).join(', ')+(stats.incomplete?' · '+stats.incomplete+' need a quantity':'');
   if(!draft.items.length)picked.append(el('p','Your list is empty. Search and add materials below.','gs-empty'));
   draft.items.forEach((item,index)=>{const m=host.materials().find(m=>m.id===item.matId);const picture=shoppingPhoto(item,host.materials());const row=el('article',undefined,'gs-picked');row.append(photo({...m,...picture,name:item.name},'gs-picked-photo'));const body=el('div',undefined,'gs-picked-body');const itemName=el('strong',item.name,'gs-name');body.append(itemName);
    if(item.roomName)body.append(el('p',item.roomName,'gs-muted'));
    if(picture.referenceOnly)body.append(el('small',picture.photoReferenceNote||'Reference photo — confirm the exact model.','gs-muted'));
    quantityControl(body,item,()=>{resetReview();refreshCatalog();});
    const details=el('details',undefined,'gs-details');details.append(el('summary','Item details and notes'));
    field(details,'Material name',item.name,v=>{if(v!==item.name){item.matId=null;item.referenceMaterialId=null;item.referencePhotoUrl=null;item.photoReferenceNote='';}item.name=v;itemName.textContent=v;resetReview();refreshCatalog();});
    field(details,'Unit',item.unit,v=>{item.unit=v;resetReview();refreshCatalog();});field(details,'Notes / specifications',item.obs,v=>{item.obs=v;resetReview();},'textarea');
    if(!m){
     const hint=el('p','Use a supplier product image as a visual reference. The buyer still chooses the exact model.','gs-muted');
     const photoField=field(details,'Reference photo URL',item.referencePhotoUrl||'',v=>{
      const url=v.trim();let parsed=null;try{parsed=new URL(url);}catch{}
      photoField.setCustomValidity(url&&(!parsed||parsed.protocol!=='https:'||parsed.username||parsed.password)?'Enter a direct HTTPS image URL.':'');
      if(!photoField.validity.valid){photoField.reportValidity();return;}
      item.referencePhotoUrl=url||null;
      item.referenceMaterialId=null;
      item.photoReferenceNote=url?'Reference photo — confirm exact model before purchasing.':'';
      resetReview();
     },'url');
     photoField.setAttribute('aria-label','Reference photo URL for '+item.name);
     details.append(hint);
    }
    if(m)details.append(btn('Product details',()=>{persist();host.openMaterial(m.id);}));body.append(details);
    if(item.bought)body.append(el('p','Already purchased — purchase status is preserved.','gs-muted'));
    body.append(btn('Remove',()=>{draft.items.splice(index,1);resetReview();renderPicked();refreshCatalog();}));row.append(body);picked.append(row);
   });
  }
  function quantityControl(parent,item,onchange){const step=el('div',undefined,'gs-stepper');const input=el('input',undefined,'gs-input');input.type='number';input.min='0.01';input.step='any';input.value=item.qty??'';input.setAttribute('aria-label','Quantity of '+item.name);input.oninput=()=>{item.qty=input.value===''?null:Number(input.value);onchange();};const adjust=n=>{item.qty=Math.max(1,(Number(item.qty)||0)+n);input.value=item.qty;onchange();};step.append(btn('−',()=>adjust(-1)),input,btn('+',()=>adjust(1)),el('span',displayUnit(item.unit),'gs-unit'));parent.append(step);}
  const browse=el('section',undefined,'gs-browse');
  const tabs=el('div',undefined,'gs-tabs'),pane=el('div');browse.append(tabs,pane);const ui=draft.picker,tabButtons={};
  for(const [id,label]of [['suggested','For this work'],['library','All materials'],['manual','Write an item']]){if(id==='suggested'&&draft.mode!=='guided')continue;const b=btn(label,()=>{ui.tab=id;ui.limit=24;persist();showPane();});b.setAttribute('aria-pressed',String(ui.tab===id));tabButtons[id]=b;tabs.append(b);}
  function showPane(){Object.entries(tabButtons).forEach(([k,b])=>{b.classList.toggle('gs-primary',k===ui.tab);b.setAttribute('aria-pressed',String(k===ui.tab));});pane.replaceChildren();
   if(ui.tab==='manual'){refreshCatalog=()=>{};const manual=el('div',undefined,'gs-details');manual.append(el('p','For a material you cannot find yet. You can confirm its exact catalog product later.','gs-muted'));draft.manual=draft.manual||{name:'',qty:1,unit:'ea',cat:'geral',obs:''};const form=draft.manual;
    field(manual,'Item name',form.name,v=>form.name=v);field(manual,'Quantity',form.qty,v=>form.qty=v,'number');field(manual,'Unit',form.unit,v=>form.unit=v);field(manual,'Notes / specifications',form.obs,v=>form.obs=v,'textarea');
    manual.append(btn('Add written item',()=>{try{validateItems([form]);draft.items.push({...copy(form),name:form.name.trim(),unit:form.unit.trim(),qty:Number(form.qty),matId:null,bought:false,boughtAt:null});draft.manual=null;resetReview();renderPicked();host.notify('Item added to your list.','s');showPane();}catch(e){error(e);}},true));pane.append(manual);return;
   }
   const container=el('div');pane.append(container);
   const view=mountShoppingCatalog(container,{
    state:ui,materials:()=>{
     const all=materials();if(ui.tab!=='suggested')return all;
     const rows=suggestedMaterials(all,draft.services),explicitIds=new Set(draft.services.flatMap(s=>(s.items||[]).map(i=>i.matId).filter(Boolean)));
     return [...rows,...all.filter(m=>explicitIds.has(m.id)&&!rows.some(r=>r.id===m.id))];
    },selected:()=>draft.items,buyFrom:()=>draft.supplier||'',suggested:ui.tab==='suggested',
    subtitle:ui.tab==='suggested'?'Suggestions for '+draft.services.map(s=>s.name).join(', '):'Browse your library by department and product category.',
    persist,notify:host.notify,review:()=>{selected.open=true;selected.scrollIntoView({behavior:'smooth',block:'start'});},
    manual:()=>{ui.tab='manual';persist();showPane();},
    add:(m,qty)=>{draft.items.push({...catalogItem(m),qty});resetReview();renderPicked();host.notify(m.name+' added to your list.','s');},
    quantity:(item,qty)=>{item.qty=qty;resetReview();renderPicked();},
    remove:m=>{draft.items=draft.items.filter(i=>i.matId!==m.id);resetReview();renderPicked();}
   });refreshCatalog=view.refresh;
  }

  const manualShortcut=btn('+ Add manual item',()=>{ui.tab='manual';persist();showPane();pane.scrollIntoView({block:'nearest'});},true);manualShortcut.classList.add('gs-manual-shortcut');const workspace=el('div',undefined,'gs-workspace');browse.prepend(manualShortcut);workspace.append(selected,browse);box.append(workspace);
  const extras=el('details',undefined,'gs-details');extras.append(el('summary','Tools and templates'));
  const pipe=el('details',undefined,'gs-details');pipe.append(el('summary','Estimate conduit sticks'));let length='',bar='10',margin='0',unit='ft';field(pipe,'Measured length',length,v=>length=v,'number');field(pipe,'Stick length',bar,v=>bar=v,'number');select(pipe,'Measurement unit',unit,[['ft','ft'],['m','m']],v=>unit=v);field(pipe,'Margin (%)',margin,v=>margin=v,'number');pipe.append(btn('Add estimate',()=>{try{const qty=pipeBars(Number(length),Number(bar),Number(margin));draft.items.push({name:'Conduit — specify type and size',qty,unit:'stick',cat:'eletrica',matId:null,obs:`${length} ${unit}; sticks of ${bar} ${unit}; margin ${margin}%. Review cuts and fittings.`,bought:false,boughtAt:null});resetReview();renderPicked();selected.open=true;}catch(e){error(e);}}));extras.append(pipe,btn('Save as new template',saveTemplate),btn('Save draft',async()=>{persist();try{await saver.flush();host.notify('Draft saved. Continue it from Shopping.','s');}catch(e){error(e);}}));box.append(extras);
  const checkout=el('div',undefined,'gs-checkout');const review=el('label',undefined,'gs-check');reviewCheck=el('input');reviewCheck.type='checkbox';reviewCheck.checked=!!draft.reviewed;reviewCheck.onchange=()=>{draft.reviewed=reviewCheck.checked;persist();};review.append(reviewCheck,el('span','I checked the products and quantities.'));selected.append(review,estimate);checkout.classList.add('mc-checkout-marker');
  showSuggestions=()=>{selected.open=true;draft.suggestionAnswers=draft.suggestionAnswers||{};draft.suggestionDismissed=draft.suggestionDismissed||{};openSuggestionReview({items:()=>draft.items,materials:host.materials,answers:draft.suggestionAnswers,dismissed:draft.suggestionDismissed,persist,changed:()=>{resetReview();renderPicked();refreshCatalog();}});};
  const actions=el('div',undefined,'gs-actions');actions.append(summary,btn('+ Add manual item',()=>{ui.tab='manual';persist();showPane();pane.scrollIntoView({block:'nearest'});}),btn('Review suggestions',showSuggestions),btn('Review list',()=>{selected.open=true;selected.scrollIntoView({behavior:'smooth',block:'start'});}),btn(draft.editId?'Save changes':'Create list',saveList,true));checkout.append(actions);box.append(checkout);renderPicked();showPane();updateEstimate();persist();
 }
 async function saveTemplate(){if(busy)return;try{if(!draft.name.trim())throw Error('Enter the template name.');if(!draft.items.length||draft.items.some(i=>!i.name?.trim()))throw Error('Select materials before saving the template.');busy=true;await host.saveTemplate({name:draft.name.trim(),note:draft.note,items:draft.items.map(({id,bought,boughtAt,...i})=>i),questions:[],useIds:[...new Set(draft.services.flatMap(s=>s.useIds||[s.id.replace('guided-v1-','')]))],version:2});host.notify('New template saved in Guided Shopping.','s');}catch(e){error(e);}finally{busy=false;}}
 async function saveList(){if(busy)return;try{if(!draft.name.trim())throw Error('Enter the list name.');validateItems(draft.items);const historical=new Set((draft.baseItems||[]).map(i=>i.matId));if(draft.items.some(i=>i.matId&&!historical.has(i.matId)&&!materials().some(m=>m.id===i.matId)))throw Error('A selected material is inactive. Remove it or choose an active replacement.');if(!draft.reviewed)throw Error('Confirm your review before creating the list.');busy=true;persist();await saver.flush();draft.estimateSnapshot={...estimateList(draft.items,host.materials(),draft.supplier||''),asOf:new Date().toISOString(),beforeTax:true};const id=await host.saveList(copy(draft));saver.cancel();localStorage.removeItem(key());sessionStorage.removeItem(key());draft=null;dialog?.remove();dialog=null;host.openList(id);host.notify('List saved. You can continue customizing it.','s');}catch(e){error(e);}finally{busy=false;}}
 async function edit(id,options={}){try{await saver.flush();}catch(e){error(e);return;}let list=host.list(id);if(!list)return;if(list.listType==='draft'&&list.draftPayload?.mode==='finish'){return window.finishPlanner.launch(id);}if(list.listType!=='draft'){const saved=(host.lists?.()||[]).filter(l=>l.listType==='draft'&&l.draftPayload?.editId===id).sort((a,b)=>(b.updatedAt?.seconds||0)-(a.updatedAt?.seconds||0))[0];if(saved)list=saved;}if(list.listType==='draft'){saver.cancel();draft={...copy(list.draftPayload),draftId:list.id,draftRevision:list.draftRevision||0};if(options.manual)draft.picker={tab:'manual',term:'',category:'all',supplier:'',limit:24};editor();return;}draft={editId:id,baseList:copy(list),baseItems:host.items(id).map(copy),name:list.name,note:list.note||'',projectId:list.projectId||'',supplier:list.purchasingSupplier||'',mode:list.guidedMode||'custom',services:(list.guidedServices||[]).map(s=>copy(host.templates().find(t=>t.id===s.id)||s)),answers:copy(list.guidedAnswers||{}),reviewed:false,suggestionAnswers:copy(list.suggestionAnswers||{}),suggestionDismissed:copy(list.suggestionDismissed||{}),items:host.items(id).map(copy)};if(options.manual)draft.picker={tab:'manual',term:'',category:'all',supplier:'',limit:24};editor();}
 async function saveExistingTemplate(id){try{await saver.flush();}catch(e){error(e);return;}const l=host.list(id);if(!l)return;draft={name:l.name,note:l.note||'',items:host.items(id).map(copy),services:[],answers:{},projectId:l.projectId||'',mode:'custom',reviewed:false};editor();}
 window.addEventListener('online',()=>{if(draft){persist();saver.flush().catch(error);}});
 window.guidedShopping={reset:()=>{saver.cancel();draft=null;dialog?.remove();dialog=null;draftStatus=null;},launch,edit,manual:id=>edit(id,{manual:true}),reviewSuggestions:async id=>{await edit(id);if(draft?.editId===id)showSuggestions();},saveExistingTemplate,reuse,version:15};window.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog)close();});
}





