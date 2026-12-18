(function(){
'use strict';
const K=window.OIsymKidsCore,D=()=>window.OIsymDomain;
let lastId=null,adultId=null,unlockedId=null,lastView='',busy=false,attempts=0,blockedUntil=0,searchText='',category='all',page=0,brainIndex=0;
const views=['kids-home','kids-focus','kids-catalog','kids-brain','kids-rewards','kids-family'];
let focusMinutes=15,focusScene='forest',focusTask='',focusFull=false;
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e;};
const append=(e,...children)=>{e.append(...children.filter(Boolean));return e;};
const icon=(name,cls='kids-icon')=>window.OIsymIcons?.glyph(name,document,cls)||node('span',cls);
function btn(label,fn,cls='kids-button',glyph){const b=node('button',cls);b.type='button';if(glyph)b.append(icon(glyph));b.append(node('span','',label));b.addEventListener('click',fn);return b;}
const title=(t,sub)=>append(node('div','kids-heading'),node('h1','',t),sub?node('p','',sub):null);
const active=s=>!!s.profile&&(s.profile.kids?.parent?.pin||s.profile.experience==='kids'||s.profile.kids?.enabled===true||s.profile.experience!=='standard'&&D().getAgeBand(s.profile.age)==='child')&&adultId!==s.profile.id;
const canSwitch=s=>!active(s)||s.view==='kids-family'&&(!s.profile.kids?.parent?.pin||unlockedId===s.profile.id);
function enter(s){adultId=null;unlockedId=null;s.view='kids-home';}
function prepare(s,root){
 if(lastId!==s.profile.id){lastId=s.profile.id;adultId=null;unlockedId=null;attempts=0;blockedUntil=0;searchText='';category='all';page=0;brainIndex=0;focusMinutes=15;focusScene='forest';focusTask='';focusFull=false;}
 const enabled=active(s);
 if(enabled&&!views.includes(s.view)){s.view='kids-home';s.showTaskForm=false;s.editingTaskId=null;s.showActivityForm=false;s.showGoalForm=false;}
 if(!enabled&&views.includes(s.view))s.view='today';
 if(lastView==='kids-family'&&s.view!=='kids-family')unlockedId=null;
 if(!enabled||s.view!=='kids-focus')leaveFull();
 lastView=s.view;root.dataset.kids=enabled?'true':'false';
 for(const group of root.querySelectorAll('.navigation-group')){const item=group.querySelector('.nav-item');group.hidden=enabled!==Boolean(item&&views.includes(item.dataset.view));}
 root.querySelector('.kids-header-stats')?.remove();
 if(enabled){const k=K.normalize(s.profile.kids),bar=node('div','kids-header-stats');const switcher=btn('Cambiar perfil',()=>{},'kids-switch-profile','profiles');switcher.dataset.action='navigate';switcher.dataset.view='kids-family';switcher.title='Cambiar de perfil con acceso familiar';switcher.setAttribute('aria-label','Cambiar perfil');bar.append(switcher);bar.append(counter('flame',K.streak(k,D().localDate(),D().shiftDate),'Racha actual'));if(k.parent.rewards)bar.append(counter('spark',K.balance(k),'Gemas disponibles'));root.querySelector('.workspace-topbar')?.append(bar);}
 const brand=root.querySelector('.brand-copy strong');if(brand)brand.textContent=enabled?'Isym Kids':'O-Isym';
 const main=root.querySelector('#main-content');if(main&&!enabled)main.classList.remove('kids-main');
 const top=root.querySelector('.topbar-actions');if(top){top.querySelector('.kids-return-desktop')?.remove();if(adultId===s.profile.id){const b=node('button','button secondary kids-return-desktop','Volver a Kids');b.type='button';b.dataset.action='enable-kids';top.prepend(b);}}
}
function go(ctx,view){ctx.state.view=view;ctx.updateShell();}
function current(ctx){return ctx.state.profile;}
function data(ctx){return K.normalize(current(ctx).kids);}
function authorized(ctx){return !data(ctx).parent.pin||unlockedId===current(ctx).id;}
async function change(ctx,mutator,notice){
 if(busy)return false;busy=true;
 const p=current(ctx),beforeKids=p.kids,beforeTasks=p.tasks;
 try{const next=mutator(K.normalize(p.kids),p.tasks.slice());if(!next)return false;p.kids=K.normalize(next.kids);if(next.tasks)p.tasks=next.tasks;
  if(!await ctx.save()){p.kids=beforeKids;p.tasks=beforeTasks;ctx.updateShell();return false;}
  if(current(ctx).id===p.id){ctx.updateShell();if(notice)ctx.showToast(notice);}return true;
 }catch(e){p.kids=beforeKids;p.tasks=beforeTasks;ctx.showToast(e.message||'No se pudo realizar el cambio.','error');return false;}finally{busy=false;}
}
function groupFor(id){return K.CATEGORIES.find(c=>c.id===id)||K.CATEGORIES[7];}
function picture(item){const group=groupFor(item.category||item.id);const box=node('div','kids-category-art');box.style.setProperty('--item-color',item.color||group.color);box.append(icon(item.icon||group.icon,'kids-category-icon'));return box;}
function decorativeArt(id=''){const box=node('div','kids-hero-art');box.dataset.art=id||'sunset';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 260 140');svg.setAttribute('aria-hidden','true');const items=[['path',{d:'M0 106Q35 77 80 106T155 102T260 93V140H0Z',fill:'#ffffff',opacity:'.28'}],['path',{d:'M0 126Q48 100 101 123T202 117T260 113V140H0Z',fill:'#ffffff',opacity:'.48'}],['path',{d:'M152 102c-15-11-27-25-35-49l32-22 35 22c-6 23-18 39-32 49Z',fill:'#fff5d6',stroke:'#fffaf0','stroke-width':'2'}],['path',{d:'M152 102v25m0-12-13-6m13 13 10-8',stroke:'#fff5d6','stroke-width':'3',fill:'none','stroke-linecap':'round'}],['path',{d:'M131 57l20 22 19-22M152 39v40',stroke:'#bf805d',fill:'none','stroke-width':'2','stroke-linecap':'round'}],['path',{d:'M57 45l3 8 9 3-9 3-3 9-3-9-9-3 9-3Z M217 23l3 7 7 3-7 3-3 8-3-8-7-3 7-3Z',fill:'#fff9ec'}],['path',{d:'M27 86c8-13 21-11 27 0 9-4 19 3 19 10H16c0-6 5-11 11-10Zm178-21c8-10 20-10 26 0 10-3 18 3 18 9h-55c0-6 5-10 11-9Z',fill:'#fff',opacity:'.75'}]];if(id==='garden'||id==='meadow')items.splice(2,3,['path',{d:'M129 122Q130 80 150 51M130 105Q112 92 95 89M140 84Q155 67 177 66',stroke:'#287766','stroke-width':'4',fill:'none','stroke-linecap':'round'}],['path',{d:'M149 53Q117 54 110 30Q138 26 149 53Q164 22 190 28Q187 52 149 53M130 102Q100 106 89 81Q117 75 130 102M142 83Q148 60 179 60Q175 81 142 83',fill:'#ecffdb',stroke:'#68a987','stroke-width':'2'}],['path',{d:'M120 124h26l-4 13h-18Z',fill:'#edc59f'}]);
 else if(id==='comet'||id==='lavender')items.splice(2,3,['path',{d:'M78 108Q146 70 189 34Q165 77 125 99Q102 109 78 108Z',fill:'#f6d6fa',opacity:'.7'}],['path',{d:'M186 22l5 13 14 3-11 9 1 14-12-8-13 5 4-14-9-11 14-1Z',fill:'#fff5c4',stroke:'#fffaea','stroke-width':'2'}],['path',{d:'M78 97l-27 15m48-23-22 18m49-35-19 14',stroke:'#f7edff','stroke-width':'3','stroke-linecap':'round'}]);
 else if(id==='ocean'||id==='lagoon')items.splice(2,3,['path',{d:'M105 95Q133 60 181 78L205 62v40l-24-15Q133 120 105 95Z',fill:'#f7efcc',stroke:'#fffcf1','stroke-width':'2'}],['path',{d:'M137 92Q144 105 153 102M148 76q8-13 21-9l-3 13',fill:'#e6b799',stroke:'#9b8391','stroke-width':'1.5'}],['circle',{cx:'124',cy:'91',r:'2.8',fill:'#426379'}]);
 for(const [tag,attrs] of items){const e=document.createElementNS(svg.namespaceURI,tag);for(const [key,v] of Object.entries(attrs))e.setAttribute(key,v);svg.append(e);}box.append(svg);return box;}
function todays(ctx,date){return current(ctx).tasks.filter(t=>t.scheduledDate===date||!t.scheduledDate&&t.dueDate===date||!t.scheduledDate&&!t.dueDate&&t.status==='pending'||t.completedAt?.slice(0,10)===date&&t.status==='done').sort((a,b)=>(a.startTime||'99:99').localeCompare(b.startTime||'99:99'));}
function taskRow(ctx,t,date){const row=node('div','kids-task'+(t.status==='done'?' is-done':'')),check=btn(t.status==='done'?'Marcar pendiente':'Completar',()=>change(ctx,(k,tasks)=>{const target=tasks.find(x=>x.id===t.id);if(!target)return null;const done=target.status!=='done',next={...target,status:done?'done':'pending',completedAt:done?new Date().toISOString():null,updatedAt:new Date().toISOString()};return {kids:done?K.noteCompletion(k,next,date):k,tasks:tasks.map(x=>x.id===t.id?next:x)};},t.status==='done'?'Actividad pendiente':'Actividad completada'), 'kids-task-check',t.status==='done'?'tasks':null);check.setAttribute('aria-label',check.textContent+': '+t.title);check.setAttribute('aria-pressed',String(t.status==='done'));check.querySelector('span').className='kids-sr-only';
 const copy=append(node('div','kids-task-copy'),node('strong','',t.title),node('small','',(t.startTime?t.startTime+' · ':'')+(t.estimatedMinutes||15)+' min'+(t.kidsAssigned?' · Familia':'')));
 row.append(check,picture({category:t.kidsCategory}),copy);
 if(!t.kidsAssigned&&t.status!=='done'&&data(ctx).parent.allowAdd){const remove=btn('Quitar',()=>{if(confirm('¿Quitar esta actividad de tu día?'))change(ctx,(k,tasks)=>({kids:k,tasks:tasks.filter(x=>x.id!==t.id)}));},'kids-small-button','delete');remove.title='Quitar '+t.title;row.append(remove);}
 return row;}
function home(main,ctx){
 const p=current(ctx),k=data(ctx),date=ctx.localDate(),tasks=todays(ctx,date),done=tasks.filter(x=>x.status==='done').length;
 const hero=node('section','kids-hero');hero.dataset.art=k.art||'sunset';const text=append(node('div','kids-hero-copy'),node('span','kids-kicker',new Date(date+'T12:00:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})),node('h1','','¡Hola, '+p.name+'!'),node('p','','Tu día, a tu ritmo.'));
 hero.append(text,sprite(Number(k.portrait?.slice(4))||Number(current(ctx).avatarId?.split('-')[1])||1));main.append(hero);
 const layout=node('div','kids-home-layout'),day=node('section','kids-day'),top=node('div','kids-section-top');
 top.append(append(node('div'),node('h2','','Mi plan'),node('p','kids-muted',done+' / '+tasks.length+' listas')),k.parent.allowAdd?btn('Añadir',()=>go(ctx,'kids-catalog'),'kids-primary','add'):null);day.append(top);
 const progress=node('div','kids-progress');progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','Actividades completadas');progress.setAttribute('aria-valuenow',String(tasks.length?Math.round(done/tasks.length*100):0));const fill=node('span');fill.style.width=(tasks.length?done/tasks.length*100:0)+'%';progress.append(fill);day.append(progress);
 const list=node('div','kids-task-list');if(!tasks.length)list.append(append(node('div','kids-empty'),icon('today','kids-empty-icon'),node('strong','','Tu día está libre'),node('p','','Puedes añadir una actividad o disfrutar de tiempo libre.')));tasks.forEach(t=>list.append(taskRow(ctx,t,date)));day.append(list);
 const aside=node('aside','kids-side');
 const week=node('section','kids-week');week.append(node('h2','','Mi camino'),counter('flame',K.streak(k,date,D().shiftDate),'Días de racha'),node('small','kids-muted','Cada día cuenta.'));
 const days=node('div','kids-week-days');for(let i=6;i>=0;i--){const d=D().shiftDate(date,-i),marked=k.days.includes(d),dot=node('span','kids-week-day'+(marked?' marked':''),new Date(d+'T12:00:00').toLocaleDateString('es-MX',{weekday:'narrow'}));dot.title=d+(marked?' · Día organizado':'');if(k.protectedDays.includes(d)){dot.replaceChildren(sprite(24));dot.title=d+' · Protegido';}days.append(dot);}week.append(days);aside.append(week);
 aside.append(shortcut('Focus','Un rato de calma','timer','focus',()=>go(ctx,'kids-focus')));
 aside.append(shortcut('Brain Start','Una pregunta curiosa','goals','brain',()=>go(ctx,'kids-brain')));
 if(k.parent.rewards)aside.append(shortcut('Premios','Gemas y escudos','spark','reward',()=>go(ctx,'kids-rewards')));
 layout.append(day,aside);main.append(layout);
}
function addCatalog(ctx,item,date,assigned=false){const k=data(ctx);if(!assigned&&(!k.parent.allowAdd||!k.parent.allowed.includes(item.category)))return;
 if(current(ctx).tasks.some(t=>t.kidsCatalogId===item.id&&t.scheduledDate===date&&t.status==='pending')){ctx.showToast('Ya está en el plan de ese día.');return;}
 change(ctx,(next,tasks)=>{const task=ctx.createTask({title:item.title,estimatedMinutes:item.minutes,scheduledDate:date,priority:'low',reminderEnabled:false});Object.assign(task,{kidsCatalogId:item.id,kidsCategory:item.category,kidsEligible:item.eligible===true,kidsAssigned:assigned});return {kids:next,tasks:[...tasks,task]};},'Actividad añadida al plan');}
function catalog(main,ctx){
 const k=data(ctx),head=title('Explora actividades','Encuentra algo que te interese y añádelo a tu día.');main.append(head);
 if(!k.parent.allowAdd)main.append(node('p','kids-note','Tu familia organiza el plan. Puedes explorar ideas y conversar sobre ellas.'));
 const controls=node('div','kids-catalog-controls'),search=node('input','kids-search');search.type='search';search.placeholder='Buscar actividad…';search.value=searchText;search.setAttribute('aria-label','Buscar actividades');const sw=node('div','kids-search-wrap');sw.append(icon('search'),search);
 const cats=node('div','kids-categories');controls.append(sw,cats);main.append(controls);
 const results=node('section','kids-catalog-grid'),foot=node('div','kids-pagination');main.append(results,foot);
 function draw(){const entries=K.search(k,searchText,category),pages=Math.max(1,Math.ceil(entries.length/18));page=Math.min(page,pages-1);results.replaceChildren();foot.replaceChildren();
  entries.slice(page*18,page*18+18).forEach(item=>{const card=node('article','kids-activity');card.append(picture(item),append(node('div','kids-activity-copy'),node('strong','',item.title),node('small','',item.minutes+' min · '+groupFor(item.category).name)));if(k.parent.allowAdd){const add=btn('Añadir',()=>addCatalog(ctx,item,ctx.localDate()),'kids-icon-button','add');add.setAttribute('aria-label','Añadir '+item.title);add.title='Añadir al día';add.querySelector('span').className='kids-sr-only';card.append(add);}results.append(card);});
  if(!entries.length)results.append(append(node('div','kids-empty'),node('h2','','No encontramos esa actividad'),node('p','','Prueba otra palabra o pide a tu familia que cree una actividad.')));
  const prev=btn('Anterior',()=>{page--;draw();},'kids-button');prev.disabled=page===0;const next=btn('Siguiente',()=>{page++;draw();},'kids-button');next.disabled=page>=pages-1;foot.append(prev,node('span','',entries.length+' actividades · '+(page+1)+' / '+pages),next);
  for(const b of cats.children)b.setAttribute('aria-pressed',String(b.dataset.category===category));
 }
 for(const c of [{id:'all',name:'Todas'},...K.CATEGORIES.filter(x=>k.parent.allowed.includes(x.id))]){const b=btn(c.name,()=>{category=c.id;page=0;draw();},'kids-category-chip');b.dataset.category=c.id;cats.append(b);}
 if(category!=='all'&&!k.parent.allowed.includes(category))category='all';
 search.addEventListener('input',()=>{searchText=search.value;page=0;draw();});draw();
}
function brain(main,ctx){
 const items=[...K.BRAIN,...data(ctx).exercises];const index=((brainIndex%items.length)+items.length)%items.length,e=items[index];
 main.append(title('Brain Start','Una pregunta a la vez. Sin reloj, notas ni obligación de terminar.'));
 const layout=node('div','kids-brain-layout'),panel=node('section','kids-brain-question');panel.append(node('span','kids-kicker','EXPLORA'),node('h2','',e.question));
 const answer=node('div','kids-answer'),feedback=node('p','kids-feedback');feedback.setAttribute('role','status');const hint=node('p','kids-hint');hint.hidden=true;hint.textContent=e.hint||'Puedes intentarlo de otra manera.';
 const evaluate=value=>{feedback.textContent=K.check(e,value)?'¡Bien pensado! '+(e.explanation||''): 'Puedes volver a intentarlo. '+(e.explanation||'');feedback.dataset.correct=String(K.check(e,value));};
 if(e.type==='choice'||e.type==='truefalse'){(e.type==='truefalse'?['Verdadero','Falso']:e.options).forEach(o=>answer.append(btn(o,()=>evaluate(o),'kids-answer-option')));}
 else if(e.type==='order'){let chosen=[];const remaining=node('div','kids-order-pool'),sequence=node('div','kids-order-sequence');function redraw(){remaining.replaceChildren();sequence.replaceChildren();chosen.forEach((o,i)=>sequence.append(btn(o,()=>{chosen.splice(i,1);redraw();},'kids-answer-option')));e.options.forEach((o,i)=>{if(chosen.filter(x=>x===o).length>e.options.slice(0,i).filter(x=>x===o).length)return;remaining.append(btn(o,()=>{chosen.push(o);redraw();},'kids-answer-option'));});}redraw();answer.append(node('small','','Pulsa las opciones en orden.'),remaining,sequence,btn('Comprobar',()=>evaluate(chosen.join('|')),'kids-primary'));}
 else if(e.type==='match'){const pairs=e.options.map(x=>x.split('=').map(v=>v.trim())).filter(p=>p.length===2);const right=pairs.map(p=>p[1]).reverse(),fields=[];pairs.forEach(([left])=>{const wrap=node('label','kids-match-row');const select=node('select','kids-field');const placeholder=node('option','','Elegir');placeholder.value='';select.append(placeholder);right.forEach(v=>{const o=node('option','',v);o.value=v;select.append(o);});wrap.append(node('span','',left),select);fields.push([left,select]);answer.append(wrap);});answer.append(btn('Comprobar',()=>evaluate(fields.map(([l,s])=>l+'='+s.value).join('|')),'kids-primary'));}
 else{const field=node('input','kids-field');field.placeholder='Tu respuesta';field.setAttribute('aria-label','Tu respuesta');field.addEventListener('keydown',ev=>{if(ev.key==='Enter')evaluate(field.value);});answer.append(field,btn('Comprobar',()=>evaluate(field.value),'kids-primary'));}
 panel.append(answer,hint,feedback,append(node('div','kids-brain-controls'),btn('Pista',()=>{hint.hidden=!hint.hidden;},'kids-button'),btn('Otra pregunta',()=>{brainIndex++;ctx.updateShell();},'kids-button'),btn('Volver a mi día',()=>go(ctx,'kids-home'),'kids-button')));
 const art=append(node('aside','kids-brain-art'),decorativeArt('comet'),node('h2','','La curiosidad cuenta'),node('p','','No necesitas acertar todo. Puedes parar cuando quieras.'));layout.append(panel,art);main.append(layout);
}
function sprite(index){
 const img=node('span','cast-tile');
 img.style.backgroundPosition=((index-1)%6*20)+'% '+Math.floor((index-1)/6)*100/3+'%';
 return img;
}
function rewards(main,ctx){
 const k=data(ctx),today=D().localDate(),move=D().shiftDate;
 main.append(title('Tienda de gemas','Gana una gema por actividad elegible, hasta tres al día.'));
 if(!k.parent.rewards){main.append(node('p','kids-note','Tu familia desactivó las recompensas.'));return;}
 const summary=node('div','kids-reward-top');
 summary.append(counter('spark',K.balance(k),'Gemas disponibles'),node('strong','',K.streak(k,today,move)+' días de racha'));
 main.append(summary);
 const grid=node('div','goods');
 for(const item of [{id:'shield',name:'Escudo de racha',index:24,cost:3},...K.SHOP]){
  const shield=item.id==='shield',owned=k.unlocked.includes(item.id),selected=k.portrait===item.id;
  const available=K.purchase(k,item.id,today,move);
  const card=node('article','goods-item');
  const label=shield?'Proteger ayer':selected?'Volver al original':owned?'Usar':'Comprar y usar';
  const submit=btn(label,()=>change(ctx,next=>{
   const result=K.purchase(next,item.id,D().localDate(),move);
   return result?{kids:result}:null;
  },shield?'Racha protegida':'Avatar actualizado'),'kids-primary');
  submit.disabled=!available;
  card.append(sprite(item.index),node('h2','',item.name),
   node('small','',shield?'Recupera ayer si completaste anteayer y faltaste ayer.':'Avatar exclusivo'),
   owned?node('strong','',selected?'En uso':'En tu colección'):counter('spark',item.cost,'Gemas'),submit);
  grid.append(card);
 }
 main.append(grid);
}
function symbol(kind){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('class','kids-symbol kids-symbol-'+kind);svg.setAttribute('aria-hidden','true');
 const shapes=kind==='flame'?[['M21 2C25 13 35 15 35 26A15 15 0 0 1 5 26C5 19 10 14 13 10c0 8 4 9 5 9 3-5 3-11 3-17Z','#f68c4b'],['M20 17c2 5 9 8 9 14a9 9 0 0 1-18 0c0-5 4-9 9-14Z','#ffda72']]:kind==='spark'?[['M20 2 25 14 38 20 25 25 20 38 15 25 2 20 15 14Z','#eeb34d'],['M20 8 23 17 31 20 23 23 20 31 17 23 9 20 17 17Z','#fff2b1']]:[['M7 20l9 9L34 11','none']];
 for(const [d,fill] of shapes){const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);if(kind==='check'){p.setAttribute('stroke','#4caa83');p.setAttribute('stroke-width','5');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');}svg.append(p);}return svg;
}
function counter(kind,value,label){const x=node('div','kids-counter');x.setAttribute('aria-label',label+': '+value);x.title=label;x.append(kind==="spark"?sprite(23):symbol(kind),node('strong','',value));return x;}
function shortcut(label,sub,glyph,style,fn){const b=btn('',fn,'kids-shortcut kids-shortcut-'+style);b.replaceChildren(glyph==='spark'?symbol('spark'):icon(glyph,'kids-shortcut-icon'),append(node('span','kids-shortcut-copy'),node('strong','',label),node('small','',sub)),node('span','kids-chevron','›'));return b;}
function leaveFull(){if(!focusFull)return;focusFull=false;document.getElementById('app')?.classList.remove('kids-focus-full');if(document.fullscreenElement)document.exitFullscreen?.()?.catch?.(()=>{});}
document.addEventListener('fullscreenchange',()=>{if(focusFull&&!document.fullscreenElement)leaveFull();});
document.addEventListener('keydown',e=>{if(focusFull&&e.key==='Escape'){e.preventDefault();leaveFull();}});
const scenes=['retreat-0','retreat-1','retreat-2','retreat-3','lake','valley'].map((name,i)=>[i?'scene'+i:'forest',name,name+'.webp']);
function focusView(main,ctx){
 const p=current(ctx),f=p.activeFocus,remaining=f?ctx.remaining(f):focusMinutes*60;
 const layout=node('div','kids-focus-layout'),stage=node('section','kids-focus-stage'),rail=node('aside','kids-focus-rail');
 const clock=node('div','kids-focus-clock',String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0'));clock.id='focus-clock';clock.setAttribute('role','timer');
 function applyScene(){const s=scenes.find(x=>x[0]===focusScene)||scenes[0];stage.style.backgroundImage='linear-gradient(150deg,#121c2860,#111b2f9c),url("src/'+s[2]+'")';}
 applyScene();const full=btn('',()=>{if(focusFull){leaveFull();return;}focusFull=true;document.getElementById('app')?.classList.add('kids-focus-full');try{document.documentElement.requestFullscreen?.()?.catch?.(()=>{});}catch{}},'kids-focus-full-button','expand');full.setAttribute('aria-label','Pantalla completa o salir');full.title='Pantalla completa (Esc para salir)';
 const action=(label,glyph,id,cls='kids-focus-action')=>{const b=btn(label,()=>{},cls,glyph);b.dataset.action=id;b.disabled=ctx.state.focusFinishing===true;return b;};
 const label=node('p','kids-focus-label',f?(f.isBreak?'Descanso':f.pausedAt?'En pausa':'A concentrarse'):'Un momento de calma');
 const actions=node('div','kids-focus-actions');if(!f)actions.append(action('Empezar','timer','focus-start','kids-focus-action kids-focus-start'),action('Descansar','today','focus-break'));else if(ctx.saveBlocked)actions.append(action('Guardar de nuevo','save','focus-retry-save'));else actions.append(action(f.pausedAt?'Continuar':'Pausa','timer','focus-toggle','kids-focus-action kids-focus-start'),action('Terminar','tasks','focus-stop'));
 stage.append(full,label,clock,actions);
 const task=node('select','kids-field');task.id='focus-task';task.setAttribute('aria-label','Actividad');const free=node('option','','Libre');free.value='';task.append(free);p.tasks.filter(t=>t.status==='pending'||t.id===f?.taskId).forEach(t=>{const o=node('option','',t.title);o.value=t.id;task.append(o);});task.value=f?f.taskId||'':focusTask;task.disabled=!!f;task.addEventListener('change',()=>{focusTask=task.value;});rail.append(node('h2','','Actividad'),task);
 const duration=node('input');duration.type='hidden';duration.id='focus-duration';duration.value=String(f?Math.round(f.durationSeconds/60):focusMinutes);const chips=node('div','kids-duration-chips');[5,10,15,20,25].forEach(m=>{const b=btn(String(m),()=>{focusMinutes=m;duration.value=String(m);clock.textContent=String(m).padStart(2,'0')+':00';for(const c of chips.children)c.setAttribute('aria-pressed',String(c===b));},'kids-duration');b.setAttribute('aria-label',m+' minutos');b.setAttribute('aria-pressed',String(m===Number(duration.value)));b.disabled=!!f;chips.append(b);});rail.append(node('h2','','Minutos'),duration,chips);
 for(const delta of [-1,1]){
  const arrow=btn(delta<0?'◀':'▶',()=>{focusScene=scenes[(scenes.findIndex(x=>x[0]===focusScene)+delta+scenes.length)%scenes.length][0];applyScene();},'scene-arrow');
  arrow.setAttribute('aria-label',delta<0?'Fondo anterior':'Fondo siguiente');arrow.dataset.side=delta;stage.append(arrow);
 }
 const music=node('select','kids-field');music.name='focusMusicTrack';music.setAttribute('aria-label','Música');const mute=node('option','','Silencio');mute.value='';music.append(mute);for(const t of ctx.music){const o=node('option','',t.name);o.value=t.id;music.append(o);}music.value=p.preferences.focusMusicTrack||'';music.disabled=!!f;
 const volume=node('input','kids-volume');volume.type='range';volume.name='focusMusicVolume';volume.min='0';volume.max='100';volume.step='5';volume.value=p.preferences.focusMusicVolume??35;volume.setAttribute('aria-label','Volumen');
 rail.append(node('h2','','Música'),music,volume,node('small','kids-muted','Puedes parar cuando quieras.'));
 layout.append(stage,rail);main.append(layout);if(f&&!f.pausedAt&&!ctx.saveBlocked)ctx.startTicker();else ctx.stopTicker();
}
function field(label,type='text',value=''){const wrap=node('label','kids-form-field'),input=node('input','kids-field');input.type=type;input.value=value;wrap.append(node('span','',label),input);return[wrap,input];}
function selectField(label,items,value){const wrap=node('label','kids-form-field'),s=node('select','kids-field');items.forEach(([v,t])=>{const o=node('option','',t);o.value=v;s.append(o);});s.value=value;wrap.append(node('span','',label),s);return[wrap,s];}
function checkbox(label,checked){const input=node('input');input.type='checkbox';input.checked=checked;return [append(node('label','kids-toggle-row'),node('span','',label),input),input];}
function family(main,ctx){
 const k=data(ctx),p=current(ctx);main.append(title('Espacio familiar','Organiza y acompaña sin comparaciones ni presión.'));
 if(!authorized(ctx)){const panel=node('section','kids-family-lock');panel.append(icon('profiles','kids-empty-icon'),node('h2','','Acceso de la familia'),node('p','','Un adulto responsable puede desbloquear estos ajustes.'));
 const [wrap,pin]=field('PIN familiar','password');pin.inputMode='numeric';pin.autocomplete='off';pin.maxLength=12;const feedback=node('p','kids-feedback');feedback.setAttribute('role','status');
 async function unlock(){if(busy)return;if(Date.now()<blockedUntil){feedback.textContent='Demasiados intentos. Espera un momento.';return;}busy=true;try{if(await K.verifyPin(pin.value,k.parent.pin,window.crypto)){unlockedId=p.id;attempts=0;ctx.updateShell();}else{attempts++;if(attempts>=5){blockedUntil=Date.now()+30000;attempts=0;}feedback.textContent='PIN incorrecto.';pin.value='';pin.focus();}}catch{feedback.textContent='No se pudo verificar el PIN.';}finally{busy=false;}}
 pin.addEventListener('keydown',ev=>{if(ev.key==='Enter')unlock();});panel.append(wrap,btn('Desbloquear',unlock,'kids-primary'),feedback);main.append(panel);return;
 }
 const switchPanel=node('section','kids-family-switch');const copy=append(node('div'),node('h2','','Cambiar perfil'),node('p','kids-muted','Elige otro espacio sin borrar tus actividades.'));const picker=node('select','kids-field');picker.setAttribute('aria-label','Elegir perfil');for(const profile of ctx.state.snapshot.profiles){const o=node('option','',profile.name+(profile.id===p.id?' (actual)':''));o.value=profile.id;picker.append(o);}picker.value=p.id;const switchButton=btn('Cambiar',()=>{if(!canSwitch(ctx.state)||picker.value===p.id)return;const original=document.getElementById('profile-select');if(original){original.value=picker.value;original.dispatchEvent(new Event('change',{bubbles:true}));}},'kids-primary','profiles');switchButton.disabled=true;picker.addEventListener('change',()=>{switchButton.disabled=picker.value===p.id;});switchPanel.append(copy,picker,switchButton);main.append(switchPanel);
 const columns=node('div','kids-family-columns'),left=node('section','kids-family-pane'),right=node('section','kids-family-pane');
 const actions=append(node('div','kids-section-top'),node('h2','','Controles'),k.parent.pin?btn('Bloquear',()=>{unlockedId=null;ctx.updateShell();},'kids-button'):null);left.append(actions);
 if(!k.parent.pin)left.append(node('p','kids-note','Aún no hay PIN. Configúralo con un adulto responsable antes de utilizar el perfil sin supervisión.'));
 const [pinWrap,pin]=field(k.parent.pin?'Cambiar PIN (6–12 dígitos)':'Crear PIN (6–12 dígitos)','password');pin.inputMode='numeric';pin.autocomplete='new-password';pin.maxLength=12;
 const [confirmWrap,confirmPin]=field('Confirmar PIN','password');confirmPin.inputMode='numeric';confirmPin.maxLength=12;
 left.append(pinWrap,confirmWrap,btn('Guardar PIN',async()=>{if(busy||!authorized(ctx))return;if(pin.value!==confirmPin.value){ctx.showToast('Los PIN no coinciden.','error');return;}let record;busy=true;try{record=await K.createPin(pin.value,window.crypto);}catch(e){ctx.showToast(e.message,'error');return;}finally{busy=false;}unlockedId=p.id;await change(ctx,next=>{next.parent.pin=record;return{kids:next};},'PIN guardado');},'kids-primary'));
 const [allowWrap,allow]=checkbox('Puede añadir actividades a su día',k.parent.allowAdd),[rewardWrap,reward]=checkbox('Activar gemas y colección',k.parent.rewards);left.append(allowWrap,rewardWrap,node('h3','','Categorías disponibles'));
 const categoryChecks=K.CATEGORIES.map(c=>{const [w,i]=checkbox(c.name,k.parent.allowed.includes(c.id));left.append(w);return[c.id,i];});
 left.append(btn('Guardar controles',()=>{if(!authorized(ctx))return;change(ctx,next=>{next.parent.allowAdd=allow.checked;next.parent.rewards=reward.checked;next.parent.allowed=categoryChecks.filter(([,i])=>i.checked).map(([id])=>id);return{kids:next};},'Controles guardados');},'kids-primary'));
 left.append(node('p','kids-muted','El PIN protege los controles dentro de la aplicación. No sustituye las cuentas y controles del sistema operativo.'));
 left.append(btn('Abrir escritorio de O-Isym',()=>{if(!authorized(ctx))return;adultId=p.id;unlockedId=null;ctx.state.view='today';ctx.updateShell();},'kids-button','dashboard'));
 right.append(node('h2','','Preparar actividades'));
 const [nameWrap,name]=field('Nombre de la actividad'),[catWrap,cat]=selectField('Categoría',K.CATEGORIES.map(c=>[c.id,c.name]),'escuela'),[minsWrap,mins]=field('Duración orientativa (min)','number','15');mins.min='5';mins.max='120';
 right.append(nameWrap,catWrap,minsWrap,btn('Crear actividad',()=>{if(!authorized(ctx)||!name.value.trim())return ctx.showToast('Escribe el nombre de la actividad.','error');if(k.custom.length>=100)return ctx.showToast('Límite de actividades personalizadas.','error');change(ctx,next=>{next.custom.push({id:D().makeId('kids-activity'),title:name.value,category:cat.value,minutes:Number(mins.value),eligible:groupFor(cat.value).eligible});return{kids:next};},'Actividad guardada');},'kids-primary'));
 const customList=node('div','kids-family-list');k.custom.forEach(c=>customList.append(append(node('div','kids-family-item'),node('span','',c.title),btn('Quitar',()=>{if(authorized(ctx))change(ctx,next=>{next.custom=next.custom.filter(x=>x.id!==c.id);return{kids:next};});},'kids-small-button'))));right.append(customList);
 const [dateWrap,date]=field('Fecha para asignar','date',ctx.localDate()),[findWrap,find]=field('Buscar en el catálogo','search');const matching=node('div','kids-family-list');
 const draw=()=>{matching.replaceChildren();K.search(k,find.value,'all',true).slice(0,10).forEach(item=>matching.append(append(node('div','kids-family-item'),node('span','',item.title),btn('Asignar',()=>{if(authorized(ctx)&&date.value)addCatalog(ctx,item,date.value,true);},'kids-small-button','add'))));};find.addEventListener('input',draw);right.append(node('h3','','Asignar al plan'),dateWrap,findWrap,matching);draw();
 const assigned=node('div','kids-family-list');const drawAssigned=()=>{assigned.replaceChildren();const list=current(ctx).tasks.filter(t=>t.scheduledDate===date.value);if(!list.length)assigned.append(node('p','kids-muted','Sin actividades para esta fecha.'));list.forEach(t=>assigned.append(append(node('div','kids-family-item'),node('span','',t.title+(t.status==='done'?' · Completada':'')),btn('Quitar',()=>{if(authorized(ctx)&&confirm('¿Quitar esta actividad del plan?'))change(ctx,(next,tasks)=>({kids:next,tasks:tasks.filter(x=>x.id!==t.id)}));},'kids-small-button'))));};date.addEventListener('change',drawAssigned);right.append(node('h3','','Plan de la fecha'),assigned);drawAssigned();
 const exercise=node('details','kids-exercise-editor');exercise.append(node('summary','','Crear pregunta para Brain Start'));
 const [typeW,type]=selectField('Tipo',[['choice','Opción múltiple'],['text','Respuesta escrita'],['truefalse','Verdadero o falso'],['order','Ordenar'],['match','Relacionar']],'choice'),[qW,q]=field('Pregunta'),[oW,o]=field('Opciones separadas por | (pares A=B al relacionar)'),[aW,a]=field('Respuesta (separa el orden o los pares con |)'),[hW,h]=field('Pista (opcional)'),[eW,e]=field('Explicación (opcional)');
 exercise.append(typeW,qW,oW,aW,hW,eW,btn('Guardar pregunta',()=>{if(!authorized(ctx))return;if(!q.value.trim()||!a.value.trim()){ctx.showToast('Escribe una pregunta y una respuesta.','error');return;}const options=o.value.split('|').map(x=>x.trim()).filter(Boolean);if(['choice','order','match'].includes(type.value)&&options.length<2){ctx.showToast('Añade al menos dos opciones.','error');return;}if(type.value==='match'&&options.some(x=>!x.includes('='))){ctx.showToast('Usa pares con el formato A=B.','error');return;}if(k.exercises.length>=100){ctx.showToast('Límite de preguntas personalizadas.','error');return;}change(ctx,next=>{next.exercises.push({id:D().makeId('kids-question'),type:type.value,question:q.value,options,answer:a.value,hint:h.value,explanation:e.value});return{kids:next};},'Pregunta guardada');},'kids-primary'));
 k.exercises.forEach(x=>exercise.append(append(node('div','kids-family-item'),node('span','',x.question),btn('Quitar',()=>{if(authorized(ctx))change(ctx,next=>{next.exercises=next.exercises.filter(y=>y.id!==x.id);return{kids:next};});},'kids-small-button'))));right.append(exercise);
 columns.append(left,right);main.append(columns);
}
function render(main,ctx){main.classList.add('kids-main');({ 'kids-home':home,'kids-focus':focusView,'kids-catalog':catalog,'kids-brain':brain,'kids-rewards':rewards,'kids-family':family}[ctx.state.view]||home)(main,ctx);}
window.OIsymKids={prepare,active,canSwitch,enter,render};
})();