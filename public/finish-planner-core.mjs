// Versioned knowledge is reused across jobs; field notes never become normative rules.
export const VERSION='1.0.0';
const MA='https://www.mass.gov/doc/527-cmr-1200-massachusetts-electrical-code-effective-42426/download';
export const SOURCES={
 ma:{title:'Massachusetts 527 CMR 12.00 — effective April 24, 2026',url:MA,checked:'2026-12-04',edition:'MA / NEC 2026',status:'Primary regulation'},
 adoption:{title:'Massachusetts code adoption and prior editions',url:'https://www.mass.gov/info-details/massachusetts-electrical-code',checked:'2026-12-04',edition:'MA',status:'Primary agency'},
 gfci:{title:'Eaton — 2026 dwelling AFCI/GFCI reference',url:'https://www.eaton.com/us/en-us/products/residential/nec-2026-updates/dwelling-unit.html',checked:'2026-12-04',edition:'NEC 2026',status:'Manufacturer reference; read applicable exceptions'},
 box:{title:'RACO — steel boxes and covers installation training',url:'https://hubbellcdn.com/ohwassets/HCI/RACO/Manuals/Raco_Steel_Boxes_Covers_Training_Manual.pdf',checked:'2026-12-04',edition:'Manufacturer installation reference',status:'Manufacturer'},
 ground:{title:'RACO 973 — 10-32 grounding screw specification',url:'https://hubbellcdn.com/specsheet/973.pdf',checked:'2026-12-04',edition:'Manufacturer accessory specification',status:'Manufacturer'},
 nec:{title:'NFPA 70 — select the applicable edition',url:'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70',checked:'2026-12-04',edition:'Select project edition',status:'Primary code access; full section review needed'}
};
export const RULES=[
 {id:'ma-single',version:1,source:'ma',section:'210.21(B)(5)',scope:'Required individual branch circuit; cord-and-plug equipment',text:'When an individual branch circuit is required, use a single receptacle for a single supply cord. More than one cord requires a separate assessment.'},
 {id:'ma-afci',version:1,source:'ma',section:'210.12(B)',scope:'Dwelling 120 V, 10/15/20 A branch circuits',text:'Massachusetts expands AFCI coverage to these dwelling circuits. Record the selected permitted protection method.'},
 {id:'gfci',version:1,source:'gfci',section:'210.8; Massachusetts amendments also apply',scope:'Dwelling receptacles and specified appliances',text:'Review GFCI for kitchen, bathroom, laundry, basement, garage, outdoor and specified appliance points. Protection can be upstream; do not count a GFCI device twice.'},
 {id:'cover',version:1,source:'box',section:'Box/device mounting and matching cover',scope:'Each box layout, including mixed devices',text:'Count the cover by box layout. Four-square device mounting needs a matching cover or ring arrangement.'},
 {id:'bond',version:1,source:'box',section:'Metal-box bonding; verify NEC 250.148 / 250.8 for project edition',scope:'Metal boxes in every room',text:'Check the bonding path and included hardware. A listed screw or clip is one solution; a screw is not the only permitted method.'},
 {id:'rating',version:1,source:'nec',section:'210.21(B)(1), (B)(3); 240.4; equipment-specific rules',scope:'Receptacle ratings and conductor/overcurrent coordination',text:'Single receptacle on an individual circuit must be rated at least the circuit rating. Do not choose a breaker from cable jacket color. Full load/design review remains required.'}
];
export const DEVICES={duplex:'Duplex receptacle',single:'Single round receptacle',gfci:'GFCI duplex receptacle',switch:'Single-pole paddle switch',threeway:'Three-way paddle switch',dimmer:'LED-compatible dimmer',blank:'Blank position',light:'Luminaire / recessed light',fan:'Exhaust fan',smoke:'Smoke / CO alarm'};
export const PURPOSES=['General','Countertop','Refrigerator','Dishwasher','Disposal','Microwave','Washer','Dryer','Pump','Lighting','Fan','Smoke / CO'];
export const ROOM_TYPES=['Kitchen','Bedroom','Bathroom','Living Room','Laundry','Hallway','Basement','Garage','Outside','Other'];
export function roomSuggestions(type){
 const common=[['General receptacle','General',['duplex'],'wall'],['Lighting control','Lighting',['switch'],'wall'],['Light fixture','Lighting',['light'],'round']];
 const special={Kitchen:[['Countertop point','Countertop',['duplex'],'wall'],['Countertop + switch','Countertop',['duplex','switch'],'wall'],...['Refrigerator','Dishwasher','Disposal','Microwave'].map(p=>[p+' connection',p,['single'],'wall'])],Bathroom:[['Bathroom receptacle · check GFCI','General',['gfci'],'wall'],['Fan + light controls','Fan',['switch','switch'],'wall'],['Exhaust fan','Fan',['fan'],'round']],Laundry:[['Washer connection','Washer',['single'],'wall'],['Dryer connection · verify configuration','Dryer',['single'],'wall']],Bedroom:[['TV receptacle','General',['duplex'],'wall'],['Smoke / CO point','Smoke / CO',['smoke'],'round']],Outside:[['Outdoor receptacle','General',['duplex'],'wall'],['Exterior light','Lighting',['light'],'round']],Basement:[['Pump connection','Pump',['single'],'wall']]};
 return [...(special[type]||[]),...common].map(([label,purpose,slots,mount])=>({label,purpose,slots,mount}));
}
const clean=v=>String(v??'').trim();
const num=v=>Number.isFinite(Number(v))&&Number(v)>=0?Number(v):0;
export const clone=v=>JSON.parse(JSON.stringify(v));
export function newPlan(projectId,rooms=[],tasks=[]){
 return {version:VERSION,projectId,edition:'',occupancy:'dwelling',color:'White',rooms:rooms.filter(r=>r.projectId===projectId).map(r=>({id:r.id,name:r.name||'Room',floor:r.floor||r.floorName||'',type:ROOM_TYPES.find(t=>(r.name||'').toLowerCase().includes(t.toLowerCase()))||'Other',boxes:[],confirmed:false,evidence:tasks.filter(t=>t.roomId===r.id).map(t=>({id:t.id,title:t.title||t.name||t.text||'Recorded task',qty:t.qty??t.quantity??null,done:!!t.done}))})),circuits:[],stock:{},history:[],research:[],coverageReviewed:false};
}
export function newBox(){return {id:crypto.randomUUID(),count:1,purpose:'General',mount:'wall',material:'plastic',boxPurchase:false,slots:['duplex'],amps:15,volts:125,tr:true,location:'dry',circuitId:'',plateIncluded:false,bonding:'unknown',bondIncluded:false,pigtailIncluded:false,entry:'unknown',entryCount:1,entryIncluded:false,connection:'plug',reviewed:false};}
export function newCircuit(){return {id:crypto.randomUUID(),name:'New circuit',amps:20,volts:120,poles:1,gauge:'',protection:'',deviceGfci:false,deviceAfci:false,existing:false,panel:'',approvedType:'',individual:'unknown',cords:1,designConfirmed:false};}
export function recordChange(plan,text){plan.history.push({at:new Date().toISOString(),text});plan.history=plan.history.slice(-80);}
export function analyze(plan){
 const rows=new Map(),issues=[],checks=[];
 const issue=(text,rule,room='',blocking=true)=>issues.push({text,rule,room,blocking});
 const add=(key,name,qty,room,why,rule)=>{if(qty<=0)return;let row=rows.get(key);if(!row){row={key,name,qty:0,unit:'ea',cat:'eletrica',origins:[],reasons:[],rules:[]};rows.set(key,row);}row.qty+=qty;if(!row.origins.includes(room))row.origins.push(room);if(!row.reasons.includes(why))row.reasons.push(why);if(rule&&!row.rules.includes(rule))row.rules.push(rule);};
 if(plan.edition!=='MA2026')issue('Confirm the permit-applicable code edition. V1 rules cover Massachusetts / NEC 2026 only.','ma-single');
 if(plan.occupancy!=='dwelling')issue('V1 covers dwelling finish takeoff. Commercial/service/rough design needs separate review.','rating');
 if(!plan.rooms.length)issue('Add or import at least one room.','cover');
 const usedCircuits=new Set();
 const supplied=new Map();
 for(const r of plan.rooms)for(const b of r.boxes)for(const [index,s] of (b.slots||[]).entries()){const id=b.slotCircuits?.[index]||b.circuitId;if(s!=='blank'&&id)supplied.set(id,(supplied.get(id)||0)+num(b.count)*(s==='duplex'||s==='gfci'?2:1));}
 for(const r of plan.rooms){
  if(!clean(r.name))issue('Enter a room name.','cover');
  if(!r.confirmed)issue('Confirm this room’s complete point count and missing scope.','cover',r.name);
  for(const b of r.boxes){
   const count=num(b.count);if(!Number.isInteger(count)||count<1){issue('Box count must be a positive whole number.','cover',r.name);continue;}
   if(!b.slots?.length){issue('Select the devices in this box.','cover',r.name);continue;}
   if(b.slots.length>4)issue('Layouts above four gangs require a custom takeoff.','cover',r.name);
   if(b.slots.some(s=>!DEVICES[s]))issue('Unknown device type needs a custom specification.','cover',r.name);
   const recepts=b.slots.filter(s=>['single','duplex','gfci'].includes(s));
   const gfciNeed=recepts.length&&(['Kitchen','Bathroom','Laundry','Basement','Garage','Outside'].includes(r.type)||['Dishwasher','Microwave','Washer','Dryer','Pump'].includes(b.purpose)||/basement/i.test(r.floor||''));
   for(const [index,slot] of b.slots.entries()){
    if(slot==='blank')continue;
    const c=plan.circuits.find(c=>c.id===(b.slotCircuits?.[index]||b.circuitId));
    if(!c){issue(`${b.purpose}, position ${index+1}: assign the supplying circuit.`, 'rating',r.name);continue;}
    usedCircuits.add(c.id);
    if(!['single','duplex','gfci'].includes(slot))continue;
    if(slot==='gfci'&&['gfci','dual'].includes(c.protection))checks.push({text:`${r.name}: GFCI is already recorded at the breaker; confirm whether another GFCI receptacle is intended.`,rule:'gfci'});
    if(gfciNeed&&!['gfci','dual'].includes(c.protection)&&!c.deviceGfci&&slot!=='gfci')issue(`${b.purpose}: GFCI coverage is not recorded; check location, equipment and exceptions.`, 'gfci',r.name);
    if(c.individual==='required'&&(num(c.cords)!==1||slot!=='single'||supplied.get(c.id)!==1))issue(`${c.name}: required individual circuit needs one single receptacle for one supply cord; review multiple-cord cases separately.`, 'ma-single',r.name);
    if(c.individual==='unknown')issue(`${b.purpose}: record whether an individual circuit is required or optional. No appliance model is needed to start.`, 'ma-single',r.name);
    if(slot==='single'&&num(b.amps)<num(c.amps))issue(`${b.purpose}: single receptacle rating is below circuit amperage.`, 'rating',r.name);
    if(num(b.volts)<(num(c.volts)===120?125:num(c.volts)))issue(`${b.purpose}: verify device voltage/configuration against circuit.`, 'rating',r.name);
   }
   if(b.purpose==='Dryer'&&recepts.length&&(!b.configuration||num(b.amps)!==30||num(b.volts)!==250))issue('Dryer: confirm circuit and a listed receptacle configuration, e.g. the specified 4-wire electric dryer connection. Do not use a generic 125 V single device.', 'rating',r.name);
   if(recepts.length&&(![15,20,30,50].includes(num(b.amps))||![125,250].includes(num(b.volts))))issue(`${b.purpose}: device ampere/voltage specification needs review.`, 'rating',r.name);
   if(!b.reviewed)issue(`${b.purpose}: confirm quantities, listing, supplied accessories and connection details.`, 'cover',r.name);
   if(b.mount==='fourSquare'&&b.material!=='metal')issue('Four-square exposed-work selection requires the specified metal box/cover.','cover',r.name);
   if(b.boxPurchase)add(`box:${b.mount}:${b.material}:${b.slots.length}`,`${b.material==='metal'?'Metal':'Plastic'} ${b.mount==='fourSquare'?'4-inch square':b.mount==='round'?'round ceiling':b.slots.length+'-gang'} box — verify depth, volume and listing`,count,r.name,'Box marked for purchase','cover');
   for(const s of b.slots){if(s==='blank')continue;
    const spec=['single','duplex','gfci'].includes(s)?`${b.amps}A ${b.volts}V, ${b.configuration?b.configuration+', ':''}grounding type, ${b.tr!==false?'TR, ':''}${b.location!=='dry'?'WR, ':''}${plan.color.toLowerCase()}`:plan.color.toLowerCase();
    add(`device:${s}:${spec}`,`${DEVICES[s]||s} — ${spec}`,count,r.name,`${b.purpose} device point`,'rating');
   }
   const ceiling=b.slots.some(s=>['fan','light','smoke'].includes(s));
   if(r.type==='Outside'&&recepts.length&&b.location==='dry')issue(`${b.purpose}: confirm damp/wet location, WR device and suitable weatherproof enclosure.`, 'gfci',r.name);
   if(!b.plateIncluded&&!ceiling){const openings=b.slots.map(s=>s==='single'?'single round (match device diameter)':s==='duplex'?'duplex':s==='blank'?'blank':'decorator');const kind=b.location==='wet'?'Listed extra-duty weatherproof in-use cover — match box':b.location==='damp'?'Listed weatherproof cover for damp location — match box':b.mount==='round'?'Listed round-box device mounting cover — match box':b.mount==='fourSquare'?'Metal 4-inch square exposed-work finish cover':`${plan.color} ${b.slots.length}-gang wall plate`;const name=`${kind} — ${openings.sort().join(' + ')}`;
    add('cover:'+name,name,count,r.name,'One cover per complete box layout','cover');
   }
   if(b.slots.includes('light')&&!b.driverIncluded)add('light:driver','Compatible light driver / power supply — match luminaire specification',count,r.name,'Driver not confirmed included','cover');
   if(b.slots.includes('smoke')&&!b.alarmIncluded)add('smoke:base','Alarm mounting base / connector harness — match specified alarm system',count,r.name,'Base and connection hardware not confirmed included','cover');
   if(ceiling)checks.push({text:`${r.name}: verify canopy/trim, driver, mounting hardware and alarm compatibility/interconnection; include missing parts as extras.`,rule:'cover'});
   if(b.material==='metal'){
    if(b.bonding==='unknown')issue(`${b.purpose}: choose a verified box bonding method; it applies in every room.`, 'bond',r.name);
    if(!b.bondIncluded){const method=b.bonding==='clip'?'Listed grounding clip':b.bonding==='other'?'Listed box-bonding fitting — specify approved method':'10-32 listed grounding screw — verify box tapped hole';add('bond:'+method,method,count,r.name,'Box bonding accessory not confirmed included','bond');}
    if(!b.pigtailIncluded)add('bond:jumper','Copper equipment bonding jumper — size/length/connectors to match circuit',count,r.name,'Bonding jumper not confirmed available','bond');
   }
   if(b.entry!=='integral'&&b.entry!=='unknown'&&(!Number.isInteger(num(b.entryCount))||num(b.entryCount)<1))issue(`${b.purpose}: enter a positive whole number of cable entries.`, 'bond',r.name);
   if(b.entry==='unknown')issue(`${b.purpose}: confirm cable/raceway entry and supplied clamps/connectors.`, 'bond',r.name);
   else if(b.entry!=='integral'&&!b.entryIncluded)add('entry:'+b.entry,`${b.entry} listed connector — match cable/raceway, trade size and knockout`,count*num(b.entryCount),r.name,'One connector per recorded entry','bond');
   if(b.slots.includes('fan')&&b.mount==='round')checks.push({text:`${r.name}: a ceiling fan requires a fan-rated box; an exhaust fan uses its listed housing/mounting instructions.`,rule:'cover'});
  }
  for(const e of r.extras||[])if(!clean(e.name)||!Number.isInteger(Number(e.qty))||Number(e.qty)<=0)issue('Complete each extra material name and whole quantity.','cover',r.name);
  for(const e of r.extras||[])if(clean(e.name)&&num(e.qty)>0)add('extra:'+clean(e.name),clean(e.name),num(e.qty),r.name,'Manually specified missing accessory','cover');
 }
 for(const c of plan.circuits){
  if(!usedCircuits.has(c.id)){issue(`${c.name}: no point is linked; breaker not counted.`, 'rating','',false);continue;}
  if(![10,15,20,30,40,50,60].includes(num(c.amps))||![120,240].includes(num(c.volts))||![1,2].includes(num(c.poles)))issue(`${c.name}: confirm circuit rating, voltage and poles.`, 'rating');
  if((num(c.volts)===240&&num(c.poles)!==2)||(num(c.volts)===120&&num(c.poles)!==1))issue(`${c.name}: voltage and pole selection need review.`, 'rating');
  if(!c.gauge)issue(`${c.name}: conductor size is missing.`, 'rating');
  if(!c.designConfirmed)issue(`${c.name}: verify load, conductor, breaker rating and equipment-specific design.`, 'rating');
  if(c.gauge==='14Cu'&&num(c.amps)>15||c.gauge==='12Cu'&&num(c.amps)>20||c.gauge==='10Cu'&&num(c.amps)>30)issue(`${c.name}: conductor/breaker combination needs correction or documented applicable exception.`, 'rating');
  const needsAfci=plan.edition==='MA2026'&&plan.occupancy==='dwelling'&&num(c.volts)===120&&[10,15,20].includes(num(c.amps));
  if(needsAfci&&!['afci','dual'].includes(c.protection)&&!c.deviceAfci)issue(`${c.name}: AFCI method is missing for this dwelling circuit.`, 'ma-afci');
  if(!c.protection)issue(`${c.name}: choose breaker protection and any upstream/device protection.`, 'gfci');
  if(!clean(c.panel)||!clean(c.approvedType))issue(`${c.name}: record panel label/model and approved breaker family. Physical fit is insufficient.`, 'rating');
  if(!c.existing){const spec=`${c.amps}A ${c.poles}-pole ${c.protection==='dual'?'dual-function AFCI/GFCI':c.protection==='gfci'?'GFCI':c.protection==='afci'?'AFCI':'thermal-magnetic / protection unresolved'} breaker — ${clean(c.approvedType)||'approved type pending'} — panel ${clean(c.panel)||'pending'}`;add('breaker:'+spec,spec,1,c.name,'One breaker per unique new circuit','ma-afci');}
 }
 if(!plan.coverageReviewed)issue('Confirm remaining scope: fixture parts, device terminations/connectors, blanks, supports, labels, wet-location covers, alarms and any custom items. V1 is not a complete inspection certification.','cover');
 const items=[...rows.values()].map(row=>{const raw=plan.stock[row.key];if(raw!==undefined&&(!Number.isInteger(Number(raw))||Number(raw)<0))issue('Available stock must be a nonnegative whole quantity: '+row.name,'cover');const available=num(raw);return {...row,available,buy:Math.max(0,row.qty-available)};});
 return {items,issues,checks,blocking:issues.filter(i=>i.blocking).length};
}
export function shoppingItems(plan){return analyze(plan).items.filter(i=>i.buy>0).map(i=>({name:i.name,qty:i.buy,unit:'ea',cat:i.cat,matId:null,bought:false,boughtAt:null,roomName:i.origins.join(', '),obs:`Needed: ${i.qty}; confirmed available: ${i.available}. ${i.reasons.join('; ')}. Rules: ${i.rules.join(', ')}. Finish Planner ${VERSION}.`}));}
