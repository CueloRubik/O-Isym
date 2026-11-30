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
 if(main.dataset.view!=='focus'){stage=null;return;}
 profile=String(id);stage=main.querySelector('.studio-focus-stage');if(!stage)return;
 const panel=main.querySelector('.focus-panel'),toolbar=document.createElement('div');toolbar.className='studio-stage-tools';
 const expand=document.createElement('button');expand.type='button';expand.className='studio-tool studio-expand';expand.addEventListener('click',e=>{if(immersive)leave();else enter();if(e.detail>0)expand.blur();});toolbar.append(expand);stage.append(toolbar);
 const gallery=document.createElement('div');gallery.className='studio-scene-gallery';
 scenes.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='studio-scene-choice';b.dataset.scene=s.id;const preview=document.createElement('span');preview.className='studio-scene-thumb';if(s.file)preview.style.backgroundImage='url("assets/studio/'+s.file+'")';const label=document.createElement('span');label.textContent=s.name;b.append(preview,label);b.addEventListener('click',()=>applyScene(s.id));gallery.append(b);});
 const picker=disclosure('Ambiente visual',[gallery],true);stage.after(picker);
 const fields=[...panel.children].filter(e=>e.classList.contains('field')||e.classList.contains('focus-hint'));
 if(fields.length)picker.after(disclosure('Tarea, actividad y duración',fields,!panel.querySelector('#focus-duration')?.disabled));
 const music=panel.querySelector('.focus-music-settings'),alarm=panel.querySelector('.focus-alarm-settings'),heading=panel.querySelector('.focus-settings-heading');
 if(heading)heading.remove();if(music||alarm)panel.append(disclosure('Música y alarmas',[music,alarm]));
 applyScene(read(),false);update();
}
window.OIsymStudio={sync,leave};
})();