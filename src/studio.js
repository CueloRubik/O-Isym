(function(){
'use strict';
const scenes=[{id:'desk',name:'Ventana al bosque',file:'desk.svg'},{id:'adams',name:'Paisaje I',file:'adams.jpg'},{id:'holowaychuk',name:'Paisaje II',file:'holowaychuk.jpg'},{id:'night',name:'Noche tranquila',file:'night.svg'},{id:'plain',name:'Sin imagen',file:''}];
let immersive=false,profile='',idle,stage=null,scene='desk';
const root=()=>document.getElementById('app');
const key=()=> 'oisym.studio.scene.'+profile;
const read=()=>{try{return localStorage.getItem(key())||'desk';}catch{return 'desk';}};
function applyScene(value,save=true){
 scene=scenes.some(s=>s.id===value)?value:'desk';
 if(save)try{localStorage.setItem(key(),scene);}catch{}
 const s=scenes.find(s=>s.id===scene);
 if(stage){stage.dataset.scene=scene;stage.style.backgroundImage=s.file?'linear-gradient(180deg,rgba(12,20,28,.34),rgba(12,20,28,.52)),url("assets/studio/'+s.file+'")':'none';}
 document.querySelectorAll('.studio-scene-choice').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
}
function icon(name){return window.OIsymIcons?.glyph(name,document,'studio-icon')||document.createTextNode('');}
function reveal(){if(!immersive)return;root()?.classList.add('studio-controls-visible');clearTimeout(idle);idle=setTimeout(()=>root()?.classList.remove('studio-controls-visible'),2400);}
function update(){root()?.classList.toggle('studio-immersive',immersive);const b=document.querySelector('.studio-expand');if(b){const label=immersive?'Salir de pantalla completa (Esc)':'Pantalla completa';b.title=label;b.setAttribute('aria-label',label);b.replaceChildren(icon(immersive?'minimize':'expand'));}if(immersive)reveal();}
function enter(){if(immersive)return;immersive=true;update();try{document.documentElement.requestFullscreen?.()?.catch?.(()=>{});}catch{}}
function leave(){if(!immersive)return;immersive=false;clearTimeout(idle);root()?.classList.remove('studio-controls-visible');update();if(document.fullscreenElement)try{document.exitFullscreen()?.catch?.(()=>{});}catch{}}
document.addEventListener('fullscreenchange',()=>{if(immersive&&!document.fullscreenElement)leave();});
document.addEventListener('keydown',e=>{if(immersive&&e.key==='Escape'){e.preventDefault();leave();}else if(immersive)reveal();});
document.addEventListener('pointermove',reveal,{passive:true});
function disclosure(title,items,open=false){const d=document.createElement('details');d.className='studio-disclosure';d.open=open;const s=document.createElement('summary');s.textContent=title;d.append(s,...items.filter(Boolean));return d;}
function sync(main,id){
 root()?.classList.add('compact-studio');
 if(root())root().dataset.compactView=main.dataset.view||'';
 main.classList.toggle('compact-board-editor',!!main.querySelector('.ideas-canvas-viewport'));
 if(main.dataset.view!=='focus'){stage=null;compactOther(main);return;}
 profile=String(id);stage=main.querySelector('.studio-focus-stage');if(!stage)return;
 const panel=main.querySelector('.focus-panel'),toolbar=document.createElement('div');toolbar.className='studio-stage-tools';
 const expand=document.createElement('button');expand.type='button';expand.className='studio-tool studio-expand';expand.addEventListener('click',e=>{if(immersive)leave();else enter();if(e.detail>0)expand.blur();});toolbar.append(expand);stage.append(toolbar);
 const gallery=document.createElement('div');gallery.className='studio-scene-gallery';
 scenes.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='studio-scene-choice';b.dataset.scene=s.id;const preview=document.createElement('span');preview.className='studio-scene-thumb';if(s.file)preview.style.backgroundImage='url("assets/studio/'+s.file+'")';const label=document.createElement('span');label.textContent=s.name;b.append(preview,label);b.addEventListener('click',()=>applyScene(s.id));gallery.append(b);});
 const rail=node('aside','compact-focus-rail');
 const fields=[...panel.children].filter(e=>e.classList.contains('field'));
 const hint=panel.querySelector('.focus-hint');if(hint)hint.classList.add('compact-secondary-note');
 const music=panel.querySelector('.focus-music-settings'),alarm=panel.querySelector('.focus-alarm-settings'),heading=panel.querySelector('.focus-settings-heading');
 if(heading)heading.remove();
 const top=node('div','compact-focus-fields');top.append(node('h2','','Sesión'),...fields);if(hint)top.append(hint);rail.append(top);
 const picker=node('div','compact-focus-scenes');picker.append(node('h2','','Ambiente'),gallery);rail.append(picker);
 if(music){const selectField=music.querySelector('[name="focusMusicTrack"]')?.closest('.field');const volumeField=music.querySelector('[name="focusMusicVolume"]')?.closest('.field');const quick=node('div','compact-focus-sound');quick.append(node('h2','','Música'));if(selectField)quick.append(selectField);if(volumeField)quick.append(volumeField);rail.append(quick);}
 const extra=node('div','compact-focus-extra');const history=main.querySelector('.compact-focus-history'),stats=main.querySelector('.focus-stats');
 if(music||alarm)extra.append(pop('Sonido y alarmas',[music,alarm]));if(stats||history)extra.append(pop('Historial',[stats,history]));rail.append(extra);
 panel.append(rail);applyScene(read(),false);update();
}

function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function pop(label,items){const d=node('details','compact-pop');const s=node('summary','compact-pop-trigger',label);const body=node('div','compact-pop-body');body.append(...items.filter(Boolean));d.append(s,body);return d;}
function moveActions(parent,buttons,label='Más'){if(!parent||!buttons.length)return;parent.append(pop(label,buttons));}
function compactOther(main){
 const view=main.dataset.view;
 if(view==='settings'||view==='profiles')enhanceSettings(main);
 if(view==='planner'&&main.classList.contains('compact-board-editor')){
   const bar=main.querySelector('.ideas-canvas-toolbar'),header=main.querySelector('.ideas-canvas-header');
   if(!bar||!header)return;
   const actions=header.querySelector('.ideas-library-header-actions');if(actions){const buttons=[...actions.children];const back=buttons.find(x=>x.dataset.action==='ideas-library');if(back){back.title='Mis pizarrones';back.setAttribute('aria-label','Mis pizarrones');actions.prepend(back);}moveActions(actions,buttons.filter(x=>x!==back),'Archivo');}
   const groups=[...bar.querySelectorAll('.ideas-tool-group')],edit=groups[0],connect=groups[1],nav=groups[2],filters=bar.querySelector('.ideas-canvas-filter-tools'),help=bar.querySelector('.ideas-help-panel');
   if(edit&&connect&&nav){
    const group=edit.querySelector('[data-action="ideas-group-create"]');if(group)connect.append(group);
    for(const b of edit.querySelectorAll('[data-action="ideas-history-undo"],[data-action="ideas-history-redo"]'))compactIcon(b);
    const center=nav.querySelector('[data-action="ideas-canvas-center"]'),helpButton=nav.querySelector('[data-action="ideas-help"]');
    const viewMenu=pop('Vista',[center,helpButton,help]);if(helpButton&&help){helpButton.addEventListener('click',()=>viewMenu.open=true);}
    bar.append(pop('Conectar y agrupar',[connect]));if(filters)bar.append(pop('Filtrar',[filters]));bar.append(viewMenu);
    for(const b of nav.querySelectorAll('[data-action*="zoom"],[data-action="ideas-canvas-fit"]'))compactIcon(b);
    bar.append(nav);
   }
 }
 if(view==='planner'&&!main.classList.contains('compact-board-editor')){
  for(const group of main.querySelectorAll('.ideas-board-actions'))moveActions(group,[...group.children],'Más');
 }
 if(view==='activities'){
  for(const row of main.querySelectorAll('.activity-row')){const buttons=[...row.querySelectorAll('button')];const primary=buttons.find(b=>b.dataset.action==='task-from-activity');moveActions(row,buttons.filter(b=>b!==primary),'Más');}
 }
 if(view==='goals'){
  for(const row of main.querySelectorAll('.goal-row .button-group'))moveActions(row,[...row.querySelectorAll('[data-action="edit-goal"],[data-action="archive-goal"]')],'Más');
 }
 if(view==='insights'){
  for(const card of main.querySelectorAll('.compact-week-chart')){
   const plot=node('div','compact-plot');for(const line of [...card.querySelectorAll('.chart-line')]){
    const track=line.querySelector('.chart-track'),fill=line.querySelector('.chart-fill');if(!track||!fill)continue;
    fill.style.height=fill.style.width;fill.style.width='100%';
    line.classList.add('compact-column');const label=line.firstElementChild,value=line.lastElementChild;line.append(value,track,label);plot.append(line);
   }card.append(plot);
  }
 }
}
function enhanceControls(main){
 for(const select of main.querySelectorAll('select')){
  if(select.classList.contains('curated-hidden-select')||select.multiple||select.size>1)continue;
  const opts=[...select.options];if(!opts.length)continue;
  const field=select.closest('.field');if(!field)continue;
  const name=field.querySelector('.field-label')?.textContent||select.name;
  if(!(opts.length===2&&opts.every(x=>['true','false'].includes(x.value)))){
   const menu=node('details','compact-pop curated-select'),trigger=node('summary','compact-pop-trigger curated-select-trigger'),body=node('div','compact-pop-body curated-select-options');
   const current=node('span','curated-select-current');trigger.append(current);menu.append(trigger,body);
   const choices=opts.map(option=>{const b=node('button','curated-select-option',option.textContent);b.type='button';b.disabled=option.disabled;b.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));menu.open=false;trigger.focus();});body.append(b);return [option,b];});
   const sync=()=>{current.textContent=select.selectedOptions[0]?.textContent||'Seleccionar';trigger.setAttribute('aria-label',name+': '+current.textContent);for(const [o,b] of choices)b.setAttribute('aria-pressed',String(o.selected));menu.classList.toggle('curated-select-disabled',select.disabled);trigger.tabIndex=select.disabled?-1:0;};sync();
   trigger.addEventListener('click',e=>{if(select.disabled)e.preventDefault();});select.addEventListener('change',sync);select.classList.add('curated-hidden-select');select.setAttribute('aria-hidden','true');select.tabIndex=-1;field.append(menu);continue;
  }
  const opts=[...select.options];if(opts.length!==2||!opts.every(x=>['true','false'].includes(x.value)))continue;
  const field=select.closest('.field');if(!field)continue;
  const toggle=node('button','curated-switch');toggle.type='button';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label',field.querySelector('.field-label')?.textContent||select.name);
  const track=node('span','curated-switch-track');track.append(node('span','curated-switch-knob'));toggle.append(track);
  const sync=()=>{toggle.setAttribute('aria-checked',String(select.value==='true'));toggle.disabled=select.disabled;};sync();
  toggle.addEventListener('click',()=>{select.value=select.value==='true'?'false':'true';select.dispatchEvent(new Event('change',{bubbles:true}));sync();});select.addEventListener('change',sync);select.classList.add('curated-hidden-select');select.setAttribute('aria-hidden','true');select.tabIndex=-1;field.classList.add('curated-switch-field');field.append(toggle);
 }
}
function enhanceSettings(main){
 for(const form of main.querySelectorAll('.settings-form'))enhanceControls(form);
 if(main.dataset.view==='profiles'){
  const detail=main.querySelector('.profile-detail-panel'),actions=detail?.querySelector('.profile-management-actions');if(actions){const bs=[...actions.children];const edit=bs.find(b=>b.dataset.action==='edit-profile');moveActions(actions,bs.filter(b=>b!==edit),'Administrar');}
 }
}
function compactIcon(b){if(!b)return;const label=b.getAttribute('aria-label')||b.textContent.trim();b.title=label;b.setAttribute('aria-label',label);b.classList.add('compact-icon-action');}
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('details.compact-pop[open],details.task-action-menu[open]'))if(!d.contains(e.target))d.open=false;});
function positionPopup(details){
 if(!details.open)return;
 const body=details.querySelector(':scope > .compact-pop-body,:scope > .task-menu-choices'),anchor=details.querySelector('summary');if(!body||!anchor)return;
 body.style.position='fixed';body.style.left='0px';body.style.top='0px';body.style.right='auto';body.style.bottom='auto';
 const a=anchor.getBoundingClientRect(),p=body.getBoundingClientRect(),w=document.documentElement.clientWidth||window.innerWidth,h=document.documentElement.clientHeight||window.innerHeight;
 const left=Math.max(8,Math.min(w-p.width-8,a.right-p.width));
 const below=h-a.bottom-8,above=a.top-8;
 const useAbove=p.height>below&&above>below;
 body.style.maxHeight=Math.max(80,Math.min(h*.75,useAbove?above:below))+'px';
 body.style.left=left+'px';body.style.top=(useAbove?Math.max(8,a.top-Math.min(p.height,above)-5):a.bottom+5)+'px';
}
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches?.('details.compact-pop,details.task-action-menu'))positionPopup(d);},true);
document.addEventListener('scroll',e=>{for(const d of document.querySelectorAll('details.compact-pop[open],details.task-action-menu[open]'))if(!d.contains(e.target))positionPopup(d);},true);
window.addEventListener('resize',()=>document.querySelectorAll('details.compact-pop[open],details.task-action-menu[open]').forEach(positionPopup));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!immersive){const open=[...document.querySelectorAll('details.compact-pop[open],details.task-action-menu[open]')];if(open.length){open.forEach(d=>d.open=false);open[0].querySelector('summary')?.focus();}}});

window.OIsymStudio={sync,leave,enhanceControls};
})();