(function(){
'use strict';
const K=window.OIsymKidsCore;
const extras=[
 ['work','Trabajo y proyectos','Preparar una reunión|Revisar un proyecto|Organizar documentos|Escribir un correo|Preparar una presentación|Revisar pendientes|Organizar archivos digitales|Planificar la semana|Revisar un presupuesto|Aprender una herramienta|Revisar un informe|Preparar materiales',30,'book'],
 ['personal','Vida cotidiana','Organizar la habitación|Hacer una lista de compras|Preparar una comida|Organizar fotografías|Cuidar las plantas|Ordenar el espacio de trabajo|Planificar el fin de semana|Revisar compromisos|Preparar una salida|Llamar a un familiar|Escribir ideas|Organizar recuerdos',20,'calendar'],
 ['creative','Creación y aprendizaje','Programar un proyecto|Diseñar una interfaz|Escribir un ensayo|Practicar un instrumento|Editar fotografías|Estudiar un idioma|Investigar un tema|Preparar una maqueta|Modelar en 3D|Diseñar un logotipo|Escribir una historia|Revisar apuntes',25,'book']
 ];
const groups=[...K.CATEGORIES.map(c=>({id:c.id,name:c.name,art:c.id==='arte'||c.id==='ciencia'?'flower':c.id==='bienestar'?'cup':c.id==='rutina'||c.id==='escuela'?'calendar':'book'})),...extras.map(([id,name,, ,art])=>({id,name,art}))];
const catalog=[...K.CATALOG.map(x=>({id:x.id,title:x.title,category:x.category,minutes:x.minutes})),...extras.flatMap(([category,,titles,minutes])=>titles.split('|').map((title,i)=>({id:category+'-'+(i+1),title,category,minutes})))];
const artPaths={flower:'assets/desk/book.png',book:'assets/desk/book.png',calendar:'assets/desk/calendar.png',cup:'assets/desk/cup.png',boards:'assets/desk/board.png',goal:'assets/desk/target.png'};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
function image(art,cls='desk-art'){const n=el('img',cls);n.src=artPaths[art]||artPaths.book;n.alt='';n.draggable=false;return n;}
function action(label,fn,cls='desk-action'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function nav(label,detail,art,view){const b=el('button','desk-shortcut');b.type='button';b.dataset.action='navigate';b.dataset.view=view;const copy=el('span','desk-shortcut-copy');copy.append(el('strong','',label),el('small','',detail));b.append(image(art),copy,el('span','desk-chevron','›'));return b;}
const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let owner='',query='',savedQuery='',category='all',page=0,tab='saved',dayTab='plan',busy=false;
function setOwner(id){if(owner!==id){owner=id;query='';savedQuery='';category='all';page=0;tab='saved';dayTab='plan';}}
function home(main,ctx){
 const hero=main.querySelector('.welcome-card'),grid=main.querySelector('.dashboard-grid'),primary=grid?.querySelector('.dashboard-main'),side=grid?.querySelector('.dashboard-side');if(!hero||!primary||!side)return;
 hero.classList.add('desk-welcome');const illustration=el('div','desk-welcome-art');illustration.append(image('cup'));hero.append(illustration);
 const shortcuts=el('div','desk-shortcuts');shortcuts.append(nav('Actividades','Tus plantillas y rutinas','flower','activities'),nav('Objetivos','Avance personal','goal','goals'),nav('Pizarrones','Ideas y proyectos','boards','planner'));side.append(shortcuts);
 const children=[...primary.children];for(const c of children){if(c.querySelector('[data-action="open-inbox"]'))c.classList.add('today-inbox-card');else if(!c.matches('.today-task-card,.today-agenda-card,.today-completed-card'))c.classList.add('today-overdue-card');}
 for(const c of [...side.children]){if(c.querySelector('.week-line'))c.classList.add('today-week-card');if(c.querySelector('.suggestion'))c.classList.add('today-suggestions-card');}
 // Mobile keeps its existing summary/day/progress navigation; desktop has one working list.
 if(window.oisym?.platform==='android')return;
 const bar=el('div','desk-day-tabs');bar.setAttribute('role','group');bar.setAttribute('aria-label','Vista de mi día');
 const sets={plan:children.filter(c=>c.matches('.today-task-card,.today-agenda-card')),review:children.filter(c=>c.matches('.today-inbox-card,.today-overdue-card')),done:children.filter(c=>c.matches('.today-completed-card'))};
 const fallback=el('p','desk-day-empty','No hay elementos en esta vista.');primary.append(fallback);
 const buttons=[];function update(){for(const [key,items] of Object.entries(sets))for(const c of items)c.hidden=key!==dayTab;for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===dayTab));fallback.hidden=!!sets[dayTab]?.length;}
 for(const [key,label] of [['plan','Mi plan'],['review','Por organizar'],['done','Completadas']]){const b=action(label,()=>{dayTab=key;update();},'desk-tab');buttons.push([key,b]);bar.append(b);}
 primary.prepend(bar);update();
 const agenda=primary.querySelector('.today-agenda-card');if(agenda){const details=el('details','desk-schedule');const summary=el('summary','', 'Ver horarios');details.append(summary);agenda.replaceWith(details);details.append(agenda);sets.plan=sets.plan.map(c=>c===agenda?details:c);agenda.hidden=false;update();}
}
function activities(main,ctx){
 const saved=main.querySelector('.activity-catalog-card');if(!saved)return;
 const bar=el('div','desk-library-tabs'),library=el('section','desk-library');bar.setAttribute('role','group');bar.setAttribute('aria-label','Biblioteca de actividades');
 const choices=[['saved','Mis actividades ('+ctx.profile.activities.filter(a=>!a.archived).length+')'],['library','Ideas y sugerencias']];const tabs=[];
 const controls=el('div','desk-library-controls'),search=el('input','desk-search');search.type='search';search.placeholder='Buscar actividad…';search.value=query;search.setAttribute('aria-label','Buscar actividad');
 const date=el('input','desk-date');date.type='date';date.value=ctx.date||ctx.today;date.setAttribute('aria-label','Fecha para añadir actividades');controls.append(search);
 const cats=el('div','desk-categories'),results=el('div','desk-library-grid'),footer=el('div','desk-library-footer');
 library.append(controls,cats,results,footer);
 const catBtns=[];function matches(){const words=fold(query).trim().split(/\s+/).filter(Boolean);return catalog.filter(c=>(category==='all'||c.category===category)&&words.every(w=>fold(c.title+' '+groups.find(g=>g.id===c.category)?.name).includes(w)));}
 async function apply(item,mode,b){if(busy)return;busy=true;b.disabled=true;try{const ok=await ctx.apply(item,groups.find(g=>g.id===item.category)?.name||'Personal',mode,date.value||ctx.today);if(ok){if(mode==='save')b.textContent='Guardada';else b.textContent='Añadida';}}finally{busy=false;if(b.isConnected)b.disabled=false;}}
 function draw(){const items=matches(),pages=Math.max(1,Math.ceil(items.length/12));page=Math.min(page,pages-1);results.replaceChildren();footer.replaceChildren();for(const item of items.slice(page*12,page*12+12)){const g=groups.find(x=>x.id===item.category),card=el('article','desk-library-item'),copy=el('div','desk-library-copy');copy.append(el('strong','',item.title),el('small','',g.name+' · '+item.minutes+' min'));const buttons=el('div','desk-library-actions');const plan=action('Añadir',()=>apply(item,'plan',plan),'desk-plan');plan.title='Añadir al plan de la fecha';const keep=action('Guardar',()=>apply(item,'save',keep),'desk-keep');keep.title='Guardar como actividad reutilizable';buttons.append(plan,keep);card.append(image(g.art),copy,buttons);results.append(card);}
 if(!items.length)results.append(el('p','desk-day-empty','No hay coincidencias. Puedes crear una actividad propia.'));
 const prev=action('‹',()=>{page--;draw();},'desk-page'),next=action('›',()=>{page++;draw();},'desk-page');prev.disabled=page===0;next.disabled=page===pages-1;prev.setAttribute('aria-label','Página anterior');next.setAttribute('aria-label','Página siguiente');footer.append(prev,el('span','',items.length+' ideas · '+(page+1)+' / '+pages),next);
 for(const [id,b] of catBtns)b.setAttribute('aria-pressed',String(id===category));}
 for(const g of [{id:'all',name:'Todas'},...groups]){const b=action(g.name,()=>{category=g.id;page=0;draw();},'desk-category');catBtns.push([g.id,b]);cats.append(b);}
 search.addEventListener('input',()=>{query=search.value;page=0;draw();});
 function show(){saved.hidden=tab!=='saved';library.hidden=tab!=='library';for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(key===tab));}
 for(const [key,label] of choices){const b=action(label,()=>{tab=key;show();},'desk-tab');tabs.push([key,b]);bar.append(b);}
 const ownSearch=el('input','desk-search desk-own-search');ownSearch.type='search';ownSearch.placeholder='Buscar mis actividades…';ownSearch.value=savedQuery;ownSearch.setAttribute('aria-label','Buscar mis actividades');
 const ownTools=el('div','desk-own-tools');ownTools.append(ownSearch);saved.prepend(ownTools);
 const rows=[...saved.querySelectorAll('.activity-row')];const noResults=el('p','desk-day-empty','No hay coincidencias en tus actividades.');noResults.hidden=true;saved.append(noResults);
 function filterOwn(){let n=0;for(const row of rows){row.hidden=!fold(row.textContent).includes(fold(savedQuery).trim());if(!row.hidden)n++;}noResults.hidden=!rows.length||n>0;}ownSearch.addEventListener('input',()=>{savedQuery=ownSearch.value;filterOwn();});filterOwn();
 const dateWrap=el('label','desk-library-date');dateWrap.append(el('span','','Añadir para'),date);date.addEventListener('change',()=>ctx.setDate?.(date.value));bar.append(dateWrap);
 saved.before(bar,library);draw();show();
}
function tasks(main){const toolbar=main.querySelector('.task-toolbar');if(!toolbar)return;const links=el('div','desk-task-links');links.append(nav('Actividades','Crear desde una plantilla','flower','activities'),nav('Objetivos','Ver mis metas','goal','goals'));toolbar.after(links);}
function enhance(main,ctx){if(!main||main.dataset.view.startsWith('kids-'))return;setOwner(ctx.profile.id);if(main.dataset.view==='today')home(main,ctx);if(main.dataset.view==='activities')activities(main,ctx);if(main.dataset.view==='tasks')tasks(main);if(main.dataset.view==='goals'){for(const row of main.querySelectorAll('.goal-row'))row.classList.add('desk-goal');}}
window.OIsymDesk={enhance,catalog,groups,showSaved(){tab='saved';savedQuery='';}};
})();